/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateJobOfferDto } from './dto/create-job-offer.dto';
import { ReviewJobDto, UpdateJobOfferDto } from './dto/update-job-offer.dto';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { DataSource, FindOptionsWhere, In, Like, Repository } from 'typeorm';
import { AccountType, AuthUser, JobOfferQuery, JobOfferQueryStatus, JobOfferStatus } from 'src/types';
import { ResponseProvider } from 'src/providers/response.provider';
import { UserEntity } from 'src/entities/user.entity';
import { Sanitizer } from 'src/providers/utils.provider';
import { MilestoneEntity } from 'src/entities/milestones.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import {
  TransactionEntity,
  TransactionPurpose,
  TransactionType,
  UserType,
} from 'src/entities/transactions.entity';
import { JOB_OFFER_FEE } from 'src/constants';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { WorkerReviews } from 'src/entities/reviews.entity';
import {
  TerminationRequestEntity,
  TerminationStatus,
} from 'src/entities/termination_request.entity';
import { DisputeEntity } from 'src/entities/disputes.entity';
import { IssueEntity, IssueType } from 'src/entities/issues.entity';

@Injectable()
export class JobOffersService {
  constructor(
    @InjectRepository(JobOffersEntity)
    private jobOfferRepository: Repository<JobOffersEntity>,

    @InjectRepository(ConversationEntity)
    private conversationRepository: Repository<ConversationEntity>,

    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,

    @InjectRepository(MilestoneEntity)
    private milestoneRepository: Repository<MilestoneEntity>,

    @InjectRepository(WalletEntity)
    private walletRepository: Repository<WalletEntity>,

    @InjectRepository(TransactionEntity)
    private transactionRepository: Repository<TransactionEntity>,

    @InjectRepository(WorkerReviews)
    private workerReviewsRepo: Repository<WorkerReviews>,

    @InjectRepository(TerminationRequestEntity)
    private terminationRequestRepo: Repository<TerminationRequestEntity>,

    @InjectRepository(DisputeEntity)
    private disputeRepo: Repository<DisputeEntity>,

    @InjectRepository(IssueEntity)
    private issueRepo: Repository<IssueEntity>,

    // Inject the DataSource to use for manual transactions
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  async create(user: AuthUser, createJobOfferDto: CreateJobOfferDto) {
    const service = await this.userRepository.findOne({
      where: {
        id: createJobOfferDto.service_provider_id,
        account_type: In([AccountType.CONTRACTOR, AccountType.WORKER]),
      },
    });

    const wallet = await this.walletRepository.findOne({
      where: {
        user: {
          id: user.id,
        },
      },
    });

    if (!wallet) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'You must create a wallet before making a job offer.',
        }),
      );
    }

    if (!service) {
      throw new BadRequestException(
        "Sorry this service can't be found and doesn't exist",
      );
    }

    const systemChargeAmount = createJobOfferDto.project_budget * JOB_OFFER_FEE;
    const totalAmount = createJobOfferDto.project_budget + systemChargeAmount;
    // Ensure user has enough balance to proceed
    if (!user.wallet.canWithdraw(totalAmount)) {
      throw new UnprocessableEntityException(
        ResponseProvider.getFailedResponse({
          message: 'Insufficient balance to make this job offer.',
        }),
      );
    }

    const sanitizedJobOfferDto = Sanitizer.sanitizeObject(createJobOfferDto, [
      'milestones',
      'service_provider_id',
    ]);

    const milestones = createJobOfferDto.milestones ?? [];

    const jobOfferData = this.jobOfferRepository.create({
      ...sanitizedJobOfferDto,
      sender: user,
      service,
    });

    const jobOffer = await this.jobOfferRepository.save(jobOfferData);

    const newConversation = this.conversationRepository.create({
      job_offer: jobOffer,
      initiator: user,
      receiver: service,
    });

    await this.conversationRepository.save(newConversation);

    await Promise.all(
      milestones.map((milestone) => {
        const newMilestone = this.milestoneRepository.create({
          budget: milestone.budget,
          start_date: milestone.start_date,
          end_date: milestone.end_date,
          description: milestone.description,
          job_offer: jobOffer,
        });

        return this.milestoneRepository.save(newMilestone);
      }),
    );

    return ResponseProvider.getSuccessResponse({
      data: {
        job_offer: createJobOfferDto,
        message: 'Job Offer sent successfully',
      },
    });
  }

  private getDerivedJobOfferStatus(jobOffer: JobOffersEntity): string {
    const termination = jobOffer.termination_request;
    if (termination) {
      if (termination.status === TerminationStatus.ACCEPTED)
        return 'TERMINATED';
      if (termination.status === TerminationStatus.PENDING)
        return 'TERMINATION_REQUESTED';
    }

    if (jobOffer.disputes?.length) return 'DISPUTED';
    return jobOffer.status;
  }

async findAll(user: AuthUser, query: JobOfferQuery) {
  const whereQuery: FindOptionsWhere<JobOffersEntity> = {};

  if(query.search_query){
    whereQuery.project_title = Like(`%${query.search_query}%`);
  }

  // STATUS FILTER
  if (query.status) {
    switch (query.status) {
      case JobOfferQueryStatus.ACTIVE:
        whereQuery.status = In([
          JobOfferStatus.IN_PROGRESS,
          JobOfferStatus.IN_REVIEW,
        ]);
        break;

      case JobOfferQueryStatus.CANCELLED:
        whereQuery.status = JobOfferStatus.CANCELLED;
        break;

      case JobOfferQueryStatus.COMPLETED:
        whereQuery.status = JobOfferStatus.COMPLETED;
        break;

      case JobOfferQueryStatus.REJECTED:
        whereQuery.status = JobOfferStatus.REJECTED;
        break;

      case JobOfferQueryStatus.PENDING:
        whereQuery.status = In([JobOfferStatus.PENDING,JobOfferStatus.ACCEPTED]);
        break;

      case JobOfferQueryStatus.ALL:
        // EXCLUDE archived states if needed
        // or leave empty to get everything
        break;
    }
  }
  // CLIENT FLOW
  if (user.account_type === AccountType.CLIENT) {
    const jobOfferRes = await this.jobOfferRepository.find({
      where: {
        ...whereQuery,
        sender: { id: user.id },
      },
      relations: {
        sender: { client_profile: true },
        milestones: true,
        disputes: true,
        service: { worker_profile: true, contractor_profile: true },
        termination_request: true,
      },
      order: { created_at: 'DESC' },
    });

    const jobOffers = jobOfferRes.map((item) => ({
      ...item,
      status: this.getDerivedJobOfferStatus(item),
    }));

    return ResponseProvider.getSuccessResponse({
      data: { jobOffers },
      message: 'Job Offers retrieved successfully',
    });
  }

  // WORKER/CONTRACTOR FLOW
  const jobOfferRes = await this.jobOfferRepository.find({
    where: {
      ...whereQuery,
      service: { id: user.id },
    },
    relations: {
      milestones: true,
      disputes: true,
      sender: { client_profile: true },
      service: { worker_profile: true, contractor_profile: true },
      termination_request: true,
    },
    order: { created_at: 'DESC' },
  });

  const jobOffers = jobOfferRes.map((item) => ({
    ...item,
    status: this.getDerivedJobOfferStatus(item),
  }));

  return ResponseProvider.getSuccessResponse({
    data: { jobOffers },
    message: 'Job Offers retrieved successfully',
  });
}


  async findOne(user: AuthUser, id: string) {
    if (user.account_type === AccountType.CLIENT) {
      const jobOfferRes = await this.jobOfferRepository.findOne({
        where: {
          id,
          sender: {
            id: user.id,
          },
        },
        relations: {
          milestones: true,
          conversation: {
            initiator: true,
            receiver: true,
          },
          disputes: {
            issue: {
              conversation: true,
            },
          },
          sender: {
            client_profile: true,
          },
          service: {
            worker_profile: true,
            contractor_profile: true,
          },
          termination_request: {
            sender: true,
          },
        },
      });

      if (!jobOfferRes)
        throw new NotFoundException('Sorry this job offer cannot be found');

      const conversation = await this.conversationRepository.findOne({
        where: {
          job_offer: {
            id: jobOfferRes.id,
          },
        },
      });

      const jobService = jobOfferRes.service;

      const profile = {
        email: jobService.email,
        service_id: jobService.id,
        account_type: jobService.account_type,
        ...jobService.worker_profile,
        ...jobService.contractor_profile,
      };

      const cleanedJobOffer = Sanitizer.sanitizeObject(jobOfferRes, [
        'service',
      ]);

      const jobOffer = {
        ...cleanedJobOffer,
        service_id: profile.service_id,
        profile,
        conversation_id: conversation?.id,
        status: this.getDerivedJobOfferStatus(jobOfferRes),
        termination_sender: jobOfferRes.termination_request?.sender,
        termination_sender_id: jobOfferRes.termination_request?.sender?.id,
        termination_sender_type:jobOfferRes.termination_request?.sender?.account_type
      };

      return ResponseProvider.getSuccessResponse({
        data: { jobOffer },
        message: 'Job Offers retrived successfully',
      });
    }
    const jobOfferRes = await this.jobOfferRepository.findOne({
      where: {
        id,
        service: {
          id: user.id,
        },
      },
      relations: {
        milestones: true,
        conversation: {
          initiator: true,
          receiver: true,
        },
        disputes: true,
        sender: {
          client_profile: true,
        },
        service: {
          worker_profile: true,
          contractor_profile: true,
        },
        termination_request: {
          sender: true,
        },
      },
    });

    if (!jobOfferRes)
      throw new NotFoundException('Sorry this job offer cannot be found');
    const cleanedJobOffer = Sanitizer.sanitizeObject(jobOfferRes, []);

    const conversation = await this.conversationRepository.findOne({
      where: {
        job_offer: {
          id: jobOfferRes.id,
        },
      },
    });

    const client = jobOfferRes.sender.client_profile;

    const jobOffer = {
      ...cleanedJobOffer,
      client_id: jobOfferRes.sender.id,
      conversation_id: conversation?.id,
      client,
      status: this.getDerivedJobOfferStatus(jobOfferRes),
      termination_sender: jobOfferRes.termination_request?.sender,
      termination_sender_id: jobOfferRes.termination_request?.sender?.id,
      termination_sender_type:jobOfferRes.termination_request?.sender?.account_type

    };

    return ResponseProvider.getSuccessResponse({
      data: { jobOffer },
      message: 'Job Offers retrived successfully',
    });
  }

  update(id: number, updateJobOfferDto: UpdateJobOfferDto) {
    return `This action updates a #${id} jobOffer ${updateJobOfferDto}`;
  }

  async rejectOffer(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: {
        id,
        service: {
          id: userId,
        },
      },
      relations: {
        service: true,
      },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        'You cannot reject this offer. It may not exist or you are not authorized to act on it.',
      );
    }
    if (jobOffer.status !== JobOfferStatus.PENDING) {
      throw new ForbiddenException(
        'You cannot reject this offer. Only pending job offers can be rejected.',
      );
    }

    jobOffer.status = JobOfferStatus.REJECTED;
    jobOffer.rejected_at = new Date();

    await this.jobOfferRepository.save(jobOffer);
    // await this.reverseOfferTransactions(
    //   userId,
    //   jobOffer.project_budget,
    //   jobOffer,
    // );

    return ResponseProvider.getSuccessResponse({
      data: {
        job_offer_id: id,
      },
      message: 'Job Offer Rejected successfully',
    });
  }
  async acceptOffer(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: {
        id,
        service: {
          id: userId,
        },
      },
      relations: {
        service: true,
        sender:true,
      },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        'You cannot reject this offer. It may not exist or you are not authorized to act on it.',
      );
    }
    if (jobOffer.status !== JobOfferStatus.PENDING) {
      throw new ForbiddenException(
        'You cannot accept this offer. Only pending job offers can be accepted.',
      );
    }

    jobOffer.status = JobOfferStatus.ACCEPTED;
    jobOffer.accepted_at = new Date();

    await this.jobOfferRepository.save(jobOffer);

    return ResponseProvider.getSuccessResponse({
      data: {
        job_offer_id: id,
      },
      message: 'Job Offer Accepted successfully',
    });
  }

  async commenceJob(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: {
        id,
        sender: {
          id: userId,
        },
      },
      relations: {
        sender:{
          wallet:true
        },
      },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        'You cannot commence this offer. It may not exist or you are not authorized to act on it.',
      );
    }
    if (jobOffer.status !== JobOfferStatus.ACCEPTED) {
      throw new ForbiddenException(
        'You cannot commence this job offer. Only accepted job offers can be commenced.',
      );
    }

    const systemChargeAmount = jobOffer.project_budget * JOB_OFFER_FEE;
    const totalAmount = jobOffer.project_budget + systemChargeAmount;
    // Ensure user has enough balance to proceed
    if (!jobOffer.sender.wallet.canWithdraw(totalAmount)) {
      throw new UnprocessableEntityException(
        ResponseProvider.getFailedResponse({
          message: 'Insufficient balance to commence this job offer.',
        }),
      );
    }

    jobOffer.status = JobOfferStatus.IN_PROGRESS;
    jobOffer.commenced_at = new Date();

    await this.jobOfferRepository.save(jobOffer);
    await this.createOfferTransactions(
      jobOffer.sender.id,
      jobOffer.project_budget,
      jobOffer,
    );

    return ResponseProvider.getSuccessResponse({
      data: {
        job_offer_id: id,
      },
      message: 'Job offer commenced successfully',
    });
  }
  async completeOffer(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: [
        { id, service: { id: userId } },
        { id, sender: { id: userId } },
      ],
      relations: { service: true, sender: true },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot complete this offer. It may not exist or you are not authorized to act on it.',
        }),
      );
    }

    const isClient = jobOffer.sender.id === userId;
    const isContractor = jobOffer.service.id === userId;

    if (jobOffer.status !== JobOfferStatus.IN_PROGRESS) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot complete this offer. Only active job offers can be completed.',
        }),
      );
    }

    if (isContractor) {
      jobOffer.status = JobOfferStatus.IN_REVIEW;
      jobOffer.review_at = new Date();
      await this.jobOfferRepository.save(jobOffer);
    } else if (isClient) {
      jobOffer.status = JobOfferStatus.COMPLETED;
      jobOffer.completed_at = new Date();
      await this.jobOfferRepository.save(jobOffer);

      await this.disburseToWorker(
        jobOffer.service.id,
        jobOffer.project_budget,
        jobOffer,
      );
    } else {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'You are not authorized to complete this job offer.',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      data: { job_offer_id: id },
      message: isClient
        ? 'Job offer marked as completed successfully.'
        : 'Job offer submitted for client review successfully.',
    });
  }
  async reviewJob(id: string, userId: string, reviewJobDto: ReviewJobDto) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: { id, sender: { id: userId } },
      relations: { service: true, sender: true, review: true },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot review this offer. It may not exist or you are not authorized to act on it.',
        }),
      );
    }

    if (jobOffer.status !== JobOfferStatus.COMPLETED) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot add a review for this job. Only completed job offers can be reviewed.',
        }),
      );
    }
    if (jobOffer.review) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'You have already added a review for this job offer',
        }),
      );
    }

    const review = this.workerReviewsRepo.create({
      sender: jobOffer.sender,
      receiver: jobOffer.service,
      job_offer: jobOffer,
      rating: reviewJobDto.rating,
      comment: reviewJobDto.comment ?? '',
    });

    await this.workerReviewsRepo.save(review);

    await this.jobOfferRepository.save(jobOffer);

    return ResponseProvider.getSuccessResponse({
      data: { review },
      message: '',
    });
  }

  async acceptCompletionRequest(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: { id, sender: { id: userId } },
      relations: { service: true, sender: true },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot approve this completion request. It may not exist or you are not authorized to act on it.',
        }),
      );
    }

    if (jobOffer.status !== JobOfferStatus.IN_REVIEW) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot approve this completion request. Only job offers with a completion request can be approved.',
        }),
      );
    }

    jobOffer.status = JobOfferStatus.COMPLETED;
    jobOffer.completed_at = new Date();

    await this.jobOfferRepository.save(jobOffer);
    await this.disburseToWorker(
      jobOffer.service.id,
      jobOffer.project_budget,
      jobOffer,
    );

    return ResponseProvider.getSuccessResponse({
      data: { job_offer_id: id },
      message: 'Job Offer completed successfully.',
    });
  }
  async rejectReview(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: { id, sender: { id: userId } },
      relations: { service: true, sender: true },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot reject this offer review. It may not exist or you are not authorized to act on it.',
        }),
      );
    }

    if (jobOffer.status !== JobOfferStatus.IN_REVIEW) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot reject this offer review. Only reviewed job offers can be rejected.',
        }),
      );
    }

    jobOffer.status = JobOfferStatus.IN_PROGRESS;

    await this.jobOfferRepository.save(jobOffer);

    return ResponseProvider.getSuccessResponse({
      data: { job_offer_id: id },
      message: 'Job Offer review rejected successfully.',
    });
  }

  async cancelOffer(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: {
        id,
        sender: {
          id: userId,
        },
      },
      relations: {
        sender: true,
      },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        'You cannot reject this offer. It may not exist or you are not authorized to act on it.',
      );
    }
    if (![JobOfferStatus.PENDING, JobOfferStatus.ACCEPTED].includes(jobOffer.status)) {
      throw new ForbiddenException(
        'You cannot cancel this offer. Only pending and accepted job offers can be cancelled.',
      );
    }

    jobOffer.status = JobOfferStatus.CANCELLED;
    jobOffer.cancelled_at = new Date();

    await this.jobOfferRepository.save(jobOffer);
    await this.reverseOfferTransactions(
      userId,
      jobOffer.project_budget,
      jobOffer,
    );

    return ResponseProvider.getSuccessResponse({
      data: {
        job_offer_id: id,
      },
      message: 'Job Offer Cancelled successfully',
    });
  }
  async createJobOfferTermination(id: string, userId: string, reason: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user)
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry you are not logged in',
        }),
      );

    const jobOffer = await this.jobOfferRepository.findOne({
      where: [
        { id, sender: { id: userId } },
        { id, service: { id: userId } },
      ],
      relations: {
        sender: true,
        service: true,
        termination_request: true,
      },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You cannot terminate this offer. It may not exist or you are not authorized to act on it.',
        }),
      );
    }
    if (jobOffer.status !== JobOfferStatus.IN_PROGRESS) {
      throw new ForbiddenException(
        'You cannot terminate this offer. Only Ongoing job offers can be terminated.',
      );
    }

    if (jobOffer.termination_request) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'An ongoing termination request already exist, Please wait for the other party to accept or decline',
        }),
      );
    }

    const newTerminationRequest = this.terminationRequestRepo.create({
      reason,
      job_offer: jobOffer,
      sender: user,
    });

    const terminationRequest = await this.terminationRequestRepo.save(
      newTerminationRequest,
    );

    jobOffer.termination_request = terminationRequest;

    await this.jobOfferRepository.save(jobOffer);

    return ResponseProvider.getSuccessResponse({
      data: {
        termination_request: terminationRequest,
      },
      message: 'Termination request sent successfully',
    });
  }
  async acceptTerminationRequest(id: string, userId: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user)
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry you are not logged in',
        }),
      );

    const jobOffer = await this.jobOfferRepository.findOne({
      where: [
        { id, sender: { id: userId } },
        { id, service: { id: userId } },
      ],
      relations: {
        sender: true,
        service: true,
        termination_request: {
          sender: true,
        },
      },
    });

    const termination_request = jobOffer.termination_request;

    if (!termination_request) {
      throw new ForbiddenException(
        'A termination request does not exist, Please create one if you no longer wish to continue',
      );
    }
    if (termination_request.status != TerminationStatus.PENDING) {
      throw new ForbiddenException(
        'Only pending termination request can be accepted',
      );
    }

    if (termination_request.sender.id == userId) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'Sorry you are not allowed to accept a termination request initiated by you',
        }),
      );
    }

    termination_request.status = TerminationStatus.ACCEPTED;
    jobOffer.status = JobOfferStatus.CANCELLED;

    await this.terminationRequestRepo.save(termination_request);
    await this.jobOfferRepository.save(jobOffer);
    await this.reverseOfferTransactions(userId, jobOffer.project_budget);

    return ResponseProvider.getSuccessResponse({
      data: {
        termination_request,
      },
      message: 'Termination request accepted successfully',
    });
  }
  async rejectTerminationRequest(id: string, userId: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user)
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry you are not logged in',
        }),
      );

    const jobOffer = await this.jobOfferRepository.findOne({
      where: [
        { id, sender: { id: userId } },
        { id, service: { id: userId } },
      ],
      relations: {
        sender: true,
        service: true,
        termination_request: {
          sender: true,
        },
      },
    });

    const termination_request = jobOffer.termination_request;

    if (!termination_request) {
      throw new ForbiddenException(
        'A termination request does not exist, Please create one if you no longer wish to continue',
      );
    }

    if (termination_request.status != TerminationStatus.PENDING) {
      throw new ForbiddenException(
        'Only pending termination request can be accepted',
      );
    }

    if (termination_request.sender.id == userId) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'Sorry you are not allowed to reject a termination request initiated by you',
        }),
      );
    }

    termination_request.status = TerminationStatus.REJECTED;

    const newIssue = this.issueRepo.create({
      type: IssueType.JOB_OFFER_DISPUTE,
      user,
    });

    const issue = await this.issueRepo.save(newIssue);

    const issueConversations = [
      this.conversationRepository.create({
        issue,
        initiator: jobOffer.sender,
      }),
      this.conversationRepository.create({
        issue,
        initiator: jobOffer.service,
      }),
    ];

    await this.conversationRepository.save(issueConversations);

    const newDispute = this.disputeRepo.create({
      job_offer: jobOffer,
      issue,
      sender: jobOffer.sender.id == userId ? jobOffer.service : jobOffer.sender,
      receiver:
        jobOffer.sender.id != userId ? jobOffer.service : jobOffer.sender,
    });

    await this.disputeRepo.save(newDispute);
    await this.terminationRequestRepo.save(termination_request);

    return ResponseProvider.getSuccessResponse({
      data: {
        termination_request,
      },
      message: 'Termination request accepted successfully',
    });
  }

  /**
   * Creates all necessary debit and credit transactions for a job offer.
   * Wraps all operations in a database transaction to ensure atomicity.
   *
   * @param userId - The ID of the user sending the offer
   * @param budget - The base project budget
   * @param jobOffer - The related job offer entity (already saved)
   * @throws NotFoundException - if the user's wallet is not found
   * @throws BadRequestException - if the user has insufficient balance
   */
  private async createOfferTransactions(
    userId: string,
    budget: number,
    jobOffer?: JobOffersEntity,
  ) {
    // Fetch user's wallet with related transactions and user info
    const wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: { transactions: true, user: true },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    // Calculate the system/platform fee
    const systemChargeAmount = budget * JOB_OFFER_FEE;

    // Total amount to withdraw = project budget + platform charge

    // Begin DB transaction to ensure atomic save of all 4 transactions
    await this.dataSource.transaction(async (manager) => {
      // Debit: Client sends money to escrow
      const offerTransaction = this.transactionRepository.create({
        amount: budget,
        wallet,
        purpose: TransactionPurpose.ESCROW,
        userType: wallet.user.account_type as unknown as UserType,
        type: TransactionType.DEBIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Debit: Client pays platform fee
      const chargeTransaction = this.transactionRepository.create({
        amount: systemChargeAmount,
        wallet,
        purpose: TransactionPurpose.CHARGE,
        userType: wallet.user.account_type as unknown as UserType,
        type: TransactionType.DEBIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Credit: Escrow receives the project budget
      const escrowCredit = this.transactionRepository.create({
        amount: budget,
        purpose: TransactionPurpose.ESCROW,
        userType: UserType.SYSTEM,
        type: TransactionType.CREDIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Credit: Platform receives the charge
      const platformCredit = this.transactionRepository.create({
        amount: systemChargeAmount,
        purpose: TransactionPurpose.FUNDING,
        userType: UserType.SYSTEM,
        type: TransactionType.CREDIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Save all 4 transactions atomically
      await manager.save([
        offerTransaction,
        chargeTransaction,
        escrowCredit,
        platformCredit,
      ]);
    });
  }

  private async reverseOfferTransactions(
    userId: string,
    budget: number,
    jobOffer?: JobOffersEntity,
  ) {
    // Fetch user's wallet with related transactions and user info
    const wallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: { transactions: true, user: true },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    // Total amount to withdraw = project budget + platform charge

    // Begin DB transaction to ensure atomic save of all 4 transactions
    await this.dataSource.transaction(async (manager) => {
      // Debit: Client sends money to escrow
      const offerTransaction = this.transactionRepository.create({
        amount: budget,
        wallet,
        purpose: TransactionPurpose.REFUND,
        userType: wallet.user.account_type as unknown as UserType,
        type: TransactionType.CREDIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Credit: Escrow receives the project budget
      const escrowDebit = this.transactionRepository.create({
        amount: budget,
        purpose: TransactionPurpose.ESCROW_RELEASE,
        userType: UserType.SYSTEM,
        type: TransactionType.DEBIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Save all 4 transactions atomically
      await manager.save([offerTransaction, escrowDebit]);
    });
  }

  private async disburseToWorker(
    userId: string,
    budget: number,
    jobOffer?: JobOffersEntity,
  ) {
    // Fetch user's wallet with related transactions and user info
    const userWallet = await this.walletRepository.findOne({
      where: { user: { id: userId } },
      relations: { transactions: true, user: true },
    });

    let wallet = userWallet;

    if (!userWallet) {
      const user = await this.userRepository.findOneBy({ id: userId });

      const newWallet = this.walletRepository.create({
        user: user,
      });
      wallet = await this.walletRepository.save(newWallet);
    }

    // Total amount to withdraw = project budget + platform charge
    const systemChargeAmount = budget * 0.3;
    // Begin DB transaction to ensure atomic save of all 4 transactions
    await this.dataSource.transaction(async (manager) => {
      // Debit: Client sends money to escrow
      const offerTransaction = this.transactionRepository.create({
        amount: budget - systemChargeAmount,
        wallet,
        purpose: TransactionPurpose.ESCROW_RELEASE,
        userType: wallet.user.account_type as unknown as UserType,
        type: TransactionType.CREDIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Credit: Escrow receives the project budget
      const escrowDebit = this.transactionRepository.create({
        amount: budget,
        purpose: TransactionPurpose.ESCROW_RELEASE,
        userType: UserType.SYSTEM,
        type: TransactionType.DEBIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      const systemChargeTransaction = this.transactionRepository.create({
        amount: systemChargeAmount,
        purpose: TransactionPurpose.CHARGE,
        userType: UserType.SYSTEM,
        type: TransactionType.DEBIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Save all 4 transactions atomically
      await manager.save([
        offerTransaction,
        escrowDebit,
        systemChargeTransaction,
      ]);
    });
  }
}
