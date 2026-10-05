/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateJobOfferDto } from './dto/create-job-offer.dto';
import {
  JobTerminationDto,
  ReviewJobDto,
  UpdateJobOfferDto,
} from './dto/update-job-offer.dto';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { DataSource, FindOptionsWhere, In, Like, Repository } from 'typeorm';
import {
  AuthUser,
  JobOfferQuery,
  JobOfferQueryStatus,
  JobOfferStatus,
} from 'src/types';
import { ResponseProvider } from 'src/providers/response.provider';
import { UserEntity } from 'src/entities/user.entity';
import { Sanitizer } from 'src/providers/utils.provider';
import { MilestoneEntity } from 'src/entities/milestones.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import {
  TransactionEntity,
  TransactionPurpose,
  TransactionType,
  WalletType,
} from 'src/entities/transactions.entity';
// import { JOB_OFFER_FEE } from 'src/constants';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { WorkerReviews } from 'src/entities/reviews.entity';
import {
  TerminationRequestEntity,
  TerminationStatus,
} from 'src/entities/termination_request.entity';
import { DisputeEntity } from 'src/entities/disputes.entity';
import { IssueEntity, IssueType } from 'src/entities/issues.entity';
import { ServiceProviderEntity } from 'src/entities/service_providers.entity';
import { NotificationsService } from 'src/notifications/notifications.service';
import { NotificationScope } from 'src/entities/user-notification.entity';
import { ConversationParticipantEntity } from 'src/entities/participants.entity';
import { ProjectFileEntity } from 'src/entities/project_files.entity';
import { JobLocationEntity } from 'src/entities/job_location.entity';
import { EarningsService } from 'src/earnings/earnings.service';
import { EarningSource } from 'src/entities/earnings.entity';

@Injectable()
export class JobOffersService {
  constructor(
    @InjectRepository(JobOffersEntity)
    private jobOfferRepository: Repository<JobOffersEntity>,

    @InjectRepository(ConversationEntity)
    private conversationRepository: Repository<ConversationEntity>,

    @InjectRepository(ConversationParticipantEntity)
    private participantRepo: Repository<ConversationParticipantEntity>,

    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,

    @InjectRepository(ServiceProviderEntity)
    private serviceProviderRepo: Repository<ServiceProviderEntity>,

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

    @InjectRepository(JobLocationEntity)
    private jobLocationRepo: Repository<JobLocationEntity>,

    // Inject the DataSource to use for manual transactions
    @InjectDataSource()
    private dataSource: DataSource,

    private notificationService: NotificationsService,
    private earningsService: EarningsService,
  ) {}
  async create(user: AuthUser, createJobOfferDto: CreateJobOfferDto) {
    const serviceProvider = await this.serviceProviderRepo.findOne({
      where: {
        id: createJobOfferDto.service_provider_id,
      },
      relations: {
        user: true,
      },
    });

    if (!serviceProvider) {
      throw new BadRequestException(
        "Sorry this service can't be found and doesn't exist",
      );
    }

    const sanitizedJobOfferDto = Sanitizer.sanitizeObject(createJobOfferDto, [
      'milestones',
      'project_files',
      'service_provider_id',
    ]);

    const milestones = createJobOfferDto.milestones ?? [];
    const projectFiles = createJobOfferDto.project_files ?? [];

    const jobOffer = await this.dataSource.transaction(async (manager) => {
      const jobLocationRepo = manager.getRepository(JobLocationEntity);

      /*
       * Create Job Offer
       */
      const jobOfferData = manager.create(JobOffersEntity, {
        ...sanitizedJobOfferDto,
        sender: user,
        service_provider: serviceProvider,
      });

      const jobOffer = await manager.save(JobOffersEntity, jobOfferData);

      await jobLocationRepo.save(
        this.jobLocationRepo.create({
          ...createJobOfferDto.location,
          job_offer: jobOffer,
        }),
      );

      /*
       * Create Conversation
       */
      const newConversation = manager.create(ConversationEntity, {
        job_offer: jobOffer,
      });

      await manager.save(ConversationEntity, newConversation);

      /*
       * Create Participants
       */
      const participants = [
        manager.create(ConversationParticipantEntity, {
          user: serviceProvider.user,
          conversation: newConversation,
        }),
        manager.create(ConversationParticipantEntity, {
          user,
          conversation: newConversation,
        }),
      ];

      await manager.save(ConversationParticipantEntity, participants);

      /*
       * Create Milestones
       */
      if (milestones.length > 0) {
        const newMilestones = milestones.map((milestone) =>
          manager.create(MilestoneEntity, {
            budget: milestone.budget,
            start_date: new Date(milestone.start_date),
            end_date: new Date(milestone.end_date),
            description: milestone.description,
            job_offer: jobOffer,
          }),
        );

        await manager.save(MilestoneEntity, newMilestones);
      }

      /*
       * Create Project Files
       */
      if (projectFiles.length > 0) {
        const newProjectFiles = projectFiles.map((file) =>
          manager.create(ProjectFileEntity, {
            file_type: file.file_type,
            type: file.type,
            file_name: file.file_name,
            file_size: file.file_size,
            file_duration: file.file_duration,
            file_url: file.file_url,
            job_offer: jobOffer,
          }),
        );

        await manager.save(ProjectFileEntity, newProjectFiles);
      }

      return jobOffer;
    });

    this.notificationService
      .createNotification(serviceProvider.user, {
        title: 'New Job Offer',
        message: `You have a received a new job offer from ${user.firstname}, please check your dashboard and review details if it aligns with you`,
        scope: NotificationScope.JOB_POSTING,
        resource_id: jobOffer.id,
      })
      .catch((err) => {
        console.error(err);
      });

    return ResponseProvider.getSuccessResponse({
      data: {
        job_offer: jobOffer,
        message: 'Job Offer sent successfully',
      },
    });
  }

  private getDerivedJobOfferStatus(jobOffer: JobOffersEntity): string {
    // const termination = jobOffer.termination_request;
    // if (termination) {
    //   if (termination.status === TerminationStatus.ACCEPTED)
    //     return 'TERMINATED';
    //   if (termination.status === TerminationStatus.PENDING)
    //     return 'TERMINATION_REQUESTED';
    // }

    // if (jobOffer.disputes?.length) return 'DISPUTED';
    return jobOffer.status;
  }

  async findAll(user: AuthUser, query: JobOfferQuery) {
    const whereQuery: FindOptionsWhere<JobOffersEntity> = {};

    if (query.search_query) {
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
          whereQuery.status = In([
            JobOfferStatus.PENDING,
            JobOfferStatus.ACCEPTED,
          ]);
          break;

        case JobOfferQueryStatus.ALL:
          // EXCLUDE archived states if needed
          // or leave empty to get everything
          break;
      }
    }

    const jobOfferRes = await this.jobOfferRepository.find({
      where: [
        {
          ...whereQuery,
          sender: { id: user.id },
        },
        {
          ...whereQuery,
          service_provider: {
            user: {
              id: user.id,
            },
          },
        },
      ],
      relations: {
        sender: {},
        milestones: true,
        disputes: true,
        service_provider: {
          skills: true,
          licenses: true,
          user: true,
        },
        termination_request: true,
      },
      order: { created_at: 'DESC' },
    });

    const jobOffers = jobOfferRes.map((item) => ({
      ...item,
      status: this.getDerivedJobOfferStatus(item),
    }));

    return ResponseProvider.getSuccessResponse({
      data: { job_offers: jobOffers },
      message: 'Job Offers retrieved successfully',
    });
  }

  async findOne(user: AuthUser, id: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: [
        {
          id,
          sender: {
            id: user.id,
          },
        },
        {
          id,
          service_provider: {
            user: {
              id: user.id,
            },
          },
        },
      ],
      relations: {
        milestones: true,
        conversation: {
          participants:true
        },
        project_files: true,
        location: true,
        disputes: {
          issue: {
            conversation: true,
          },
        },
        sender: true,
        service_provider: {
          user: true,
        },
        termination_request: {
          sender: true,
        },
      },
    });

    if (!jobOffer)
      throw new NotFoundException(
        ResponseProvider.generateFailedResponse(
          "'Sorry this job offer cannot be found'",
        ),
      );

    return ResponseProvider.getSuccessResponse({
      data: { job_offer: jobOffer },
      message: 'Job Offers retrived successfully',
    });
  }

  async getJobOffer(userId: string, id: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: [
        {
          id,
          sender: {
            id: userId,
          },
        },
      ],
      relations: {
        milestones: true,
        conversation: true,
        project_files: true,
        location: true,
        disputes: {
          issue: {
            conversation: true,
          },
        },
        sender: true,
        service_provider: {
          user: true,
        },
        termination_request: {
          sender: true,
        },
      },
    });

    if (!jobOffer)
      throw new NotFoundException(
        ResponseProvider.generateFailedResponse(
          "'Sorry this job offer cannot be found'",
        ),
      );

    return jobOffer;
  }

  async update(
    id: string,
    updateJobOfferDto: UpdateJobOfferDto,
    userId: string,
  ) {
    const jobOffer = await this.getJobOffer(userId, id);

    return this.dataSource.transaction(async (manager) => {
      const jobLocationRepo = manager.getRepository(JobLocationEntity);

      const {
        milestones,
        project_files,
        service_provider_id,
        start_date,
        end_date,
        location,
        ...data
      } = updateJobOfferDto;

      // ----------------------------------------
      // Update service provider
      // ----------------------------------------

      if (service_provider_id !== undefined) {
        const serviceProvider = await manager.findOneBy(ServiceProviderEntity, {
          id: service_provider_id,
        });

        if (!serviceProvider) {
          throw new NotFoundException(
            ResponseProvider.getFailedResponse({
              message: 'Service provider not found.',
            }),
          );
        }

        jobOffer.service_provider = serviceProvider;
      }

      // ----------------------------------------
      // Update job offer fields
      // ----------------------------------------

      Object.assign(jobOffer, {
        ...data,

        ...(start_date !== undefined && {
          start_date: new Date(start_date),
        }),

        ...(end_date !== undefined && {
          end_date: new Date(end_date),
        }),
      });

      // ----------------------------------------
      // Replace location
      // ----------------------------------------

      if (location !== undefined) {
        const oldLocation = jobOffer.location;

        // First remove the FK reference from job_offers
        jobOffer.location = null;

        await manager.save(JobOffersEntity, jobOffer);

        // Now the old location is no longer referenced
        if (oldLocation) {
          await jobLocationRepo.remove(oldLocation);
        }

        // Create the new location
        const newLocation = jobLocationRepo.create({
          ...location,
        });

        const savedLocation = await jobLocationRepo.save(newLocation);

        // Attach the new location to the offer
        jobOffer.location = savedLocation;
      }

      // Save the offer with all normal field changes
      await manager.save(JobOffersEntity, jobOffer);

      // ----------------------------------------
      // Replace milestones
      // ----------------------------------------

      if (milestones !== undefined) {
        await manager.delete(MilestoneEntity, {
          job_offer: {
            id: jobOffer.id,
          },
        });

        if (milestones.length > 0) {
          const milestoneEntities = milestones.map((milestone) =>
            manager.create(MilestoneEntity, {
              budget: milestone.budget,
              start_date: new Date(milestone.start_date),
              end_date: new Date(milestone.end_date),
              description: milestone.description,
              job_offer: jobOffer,
            }),
          );

          await manager.save(MilestoneEntity, milestoneEntities);
        }
      }

      // ----------------------------------------
      // Replace project files
      // ----------------------------------------

      if (project_files !== undefined) {
        await manager.delete(ProjectFileEntity, {
          job_offer: {
            id: jobOffer.id,
          },
        });

        if (project_files.length > 0) {
          const projectFileEntities = project_files.map((file) =>
            manager.create(ProjectFileEntity, {
              file_type: file.file_type,
              type: file.type,
              file_name: file.file_name,
              file_size: file.file_size,
              file_duration: file.file_duration,
              file_url: file.file_url,
              job_offer: jobOffer,
            }),
          );

          await manager.save(ProjectFileEntity, projectFileEntities);
        }
      }

      // ----------------------------------------
      // Return updated offer
      // ----------------------------------------

      const updatedJobOffer = await manager.findOne(JobOffersEntity, {
        where: {
          id: jobOffer.id,
        },
        relations: {
          location: true,
          milestones: true,
          project_files: true,
          service_provider: true,
        },
      });

      return ResponseProvider.getSuccessResponse({
        message: 'Job offer updated successfully.',
        data: {
          job_offer: updatedJobOffer,
        },
      });
    });
  }

  async rejectOffer(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: {
        id,
        service_provider: {
          user: {
            id: userId,
          },
        },
        sender: true,
      },
      relations: {
        service_provider: {
          user: true,
        },
      },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        ResponseProvider.generateFailedResponse(
          'You cannot reject this offer. It may not exist or you are not authorized to act on it.',
        ),
      );
    }
    if (jobOffer.status !== JobOfferStatus.PENDING) {
      throw new ForbiddenException(
        ResponseProvider.generateFailedResponse(
          'You cannot reject this offer. Only pending job offers can be rejected.',
        ),
      );
    }

    jobOffer.status = JobOfferStatus.REJECTED;
    jobOffer.rejected_at = new Date();

    await this.jobOfferRepository.save(jobOffer);

    this.notificationService
      .createNotification(jobOffer.sender, {
        title: 'Job Offer Rejected',
        scope: NotificationScope.JOB_OFFER,
        message: `${jobOffer.service_provider.user.firstname} has rejected your job offer. You can review the offer for more details.`,
        resource_id: jobOffer.id,
      })
      .catch((err) => {
        console.log(err);
      });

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
        service_provider: {
          user: {
            id: userId,
          },
        },
        sender: true,
      },
      relations: {
        service_provider: {
          skills: true,
          licenses: true,
          user: true,
        },
        sender: true,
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

    void this.notificationService.createNotification(jobOffer.sender, {
      title: 'Job Offer Accepted',
      scope: NotificationScope.JOB_OFFER,
      message: `${jobOffer.service_provider.user.firstname} accepted your job offer. Complete your payment to confirm the job and get started.`,
      resource_id: jobOffer.id,
    });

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
        sender: {
          wallet: true,
        },
        service_provider: {
          user: true,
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

    jobOffer.status = JobOfferStatus.IN_PROGRESS;
    jobOffer.commenced_at = new Date();

    await this.jobOfferRepository.save(jobOffer);

    void this.notificationService.createNotification(
      jobOffer.service_provider.user,
      {
        title: 'Job Started',
        scope: NotificationScope.JOB_OFFER,
        message: `${jobOffer.sender.firstname} has started the job. You are now ready to begin working.`,
        resource_id: jobOffer.id,
      },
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
        {
          id,
          service_provider: {
            user: {
              id: userId,
            },
          },
        },
        { id, sender: { id: userId } },
      ],
      relations: {
        service_provider: {
          skills: true,
          licenses: true,
          user: true,
        },
        sender: true,
      },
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
    const isContractor = jobOffer.service_provider.user.id === userId;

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

      void this.notificationService.createNotification(jobOffer.sender, {
        title: 'Completion Request',
        scope: NotificationScope.JOB_OFFER,
        message: `${jobOffer.service_provider.user.firstname} has requested to mark the job as completed. Please review the job and confirm completion.`,
        resource_id: jobOffer.id,
      });
    } else if (isClient) {
      jobOffer.status = JobOfferStatus.COMPLETED;
      jobOffer.completed_at = new Date();

      await this.jobOfferRepository.save(jobOffer);

      void this.notificationService.createNotification(
        jobOffer.service_provider.user,
        {
          title: 'Job Completed',
          scope: NotificationScope.JOB_OFFER,
          message: `${jobOffer.sender.firstname} has marked the job as completed.`,
          resource_id: jobOffer.id,
        },
      );

      await this.createWorkerEarning(
        jobOffer.service_provider.user.id,
        jobOffer.project_budget,
        jobOffer,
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
      relations: {
        service_provider: {
          user: true,
        },
        sender: true,
        review: true,
      },
    });

    console.log({ reviewJobDto });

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

    // const review = this.workerReviewsRepo.create({
    //   sender: jobOffer.sender,
    //   receiver: jobOffer.service,
    //   job_offer: jobOffer,
    //   rating: reviewJobDto.rating,
    //   comment: reviewJobDto.comment ?? '',
    // });

    // await this.workerReviewsRepo.save(review);

    await this.jobOfferRepository.save(jobOffer);

    return ResponseProvider.getSuccessResponse({
      data: {},
      message: '',
    });
  }

  async acceptCompletionRequest(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: { id, sender: { id: userId } },
      relations: {
        service_provider: {
          user: true,
        },
        sender: true,
      },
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
    await this.createWorkerEarning(
      jobOffer.service_provider.user.id,
      jobOffer.project_budget,
      jobOffer,
    );

    void this.notificationService.createNotification(
      jobOffer.service_provider.user,
      {
        title: 'Job Completed',
        scope: NotificationScope.JOB_OFFER,
        message: `${jobOffer.sender.firstname} has confirmed the job as completed.`,
        resource_id: jobOffer.id,
      },
    );

    return ResponseProvider.getSuccessResponse({
      data: { job_offer_id: id },
      message: 'Job Offer completed successfully.',
    });
  }
  async rejectReview(id: string, userId: string) {
    const jobOffer = await this.jobOfferRepository.findOne({
      where: { id, sender: { id: userId } },
      relations: {
        service_provider: {
          user: true,
        },
        sender: true,
      },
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

    void this.notificationService.createNotification(
      jobOffer.service_provider.user,
      {
        title: 'Completion Request Rejected',
        scope: NotificationScope.JOB_OFFER,
        message: `${jobOffer.sender.firstname} has rejected the completion request. The job remains in progress.`,
        resource_id: jobOffer.id,
      },
    );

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
        service_provider: {
          user: true,
        },
      },
    });

    if (!jobOffer) {
      throw new ForbiddenException(
        'You cannot reject this offer. It may not exist or you are not authorized to act on it.',
      );
    }
    if (
      ![JobOfferStatus.PENDING, JobOfferStatus.ACCEPTED].includes(
        jobOffer.status,
      )
    ) {
      throw new ForbiddenException(
        'You cannot cancel this offer. Only pending and accepted job offers can be cancelled.',
      );
    }

    jobOffer.status = JobOfferStatus.CANCELLED;
    jobOffer.cancelled_at = new Date();

    await this.jobOfferRepository.save(jobOffer);

    if (jobOffer.service_provider) {
      this.notificationService
        .createNotification(jobOffer.service_provider.user, {
          title: 'Job Offer Cancelled',
          scope: NotificationScope.JOB_OFFER,
          message: 'The client cancelled your job offer',
          resource_id: jobOffer.id,
        })
        .catch((err) => {
          console.log(err);
        });
    }

    return ResponseProvider.getSuccessResponse({
      data: {
        job_offer_id: id,
      },
      message: 'Job Offer Cancelled successfully',
    });
  }
  async createJobOfferTermination(
    id: string,
    userId: string,
    dto: JobTerminationDto,
  ) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'Sorry you are not logged in',
        }),
      );
    }

    const jobOffer = await this.jobOfferRepository.findOne({
      where: [
        {
          id,
          sender: {
            id: userId,
          },
        },
        {
          id,
          service_provider: {
            user: {
              id: userId,
            },
          },
        },
      ],
      relations: {
        sender: true,
        service_provider: {
          user: true,
        },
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
        ResponseProvider.getFailedResponse({
          message:
            'You cannot terminate this offer. Only ongoing job offers can be terminated.',
        }),
      );
    }

    if (jobOffer.termination_request) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'An ongoing termination request already exists. Please wait for the other party to accept or decline it.',
        }),
      );
    }

    const newTerminationRequest = this.terminationRequestRepo.create({
      reason: dto.reason,
      comment: dto.comment,
      job_offer: jobOffer,
      sender: user,
    });

    const terminationRequest = await this.terminationRequestRepo.save(
      newTerminationRequest,
    );

    jobOffer.termination_request = terminationRequest;
    

    await this.jobOfferRepository.save(jobOffer);

    /**
     * Notify the other party.
     *
     * If the job sender initiated the termination,
     * notify the service provider.
     *
     * If the service provider initiated the termination,
     * notify the job sender.
     */
    const isSender = jobOffer.sender.id === userId;

    const recipient = isSender
      ? jobOffer.service_provider.user
      : jobOffer.sender;

    const initiatorName = `${user.firstname} ${user.lastname ?? ''}`.trim();

    const notificationMessage = [
      `${initiatorName} has requested to terminate the ongoing job.`,
      `Reason: ${dto.reason}`,
      dto.comment ? `Comment: ${dto.comment}` : null,
    ]
      .filter(Boolean)
      .join(' ');

    void this.notificationService.createNotification(recipient, {
      title: 'Job Termination Request',
      scope: NotificationScope.JOB_OFFER,
      message: notificationMessage,
      resource_id: jobOffer.id,
    });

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
      {
        id,
        service_provider: {
          user: {
            id: userId,
          },
        },
      },
    ],
    relations: {
      sender: true,
      service_provider: {
        user: true,
      },
      termination_request: {
        sender: true,
      },
    },
  });

  if (!jobOffer) {
    throw new ForbiddenException(
      ResponseProvider.getFailedResponse({
        message:
          'You cannot accept this termination request. It may not exist or you are not authorized to act on it.',
      }),
    );
  }

  const termination_request = jobOffer.termination_request;

  if (!termination_request) {
    throw new ForbiddenException(
      'A termination request does not exist, Please create one if you no longer wish to continue',
    );
  }

  if (termination_request.status !== TerminationStatus.PENDING) {
    throw new ForbiddenException(
      'Only pending termination request can be accepted',
    );
  }

  if (termination_request.sender.id === userId) {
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

  await this.reverseOfferTransactions(
    userId,
    jobOffer.project_budget,
  );

  // Notify the person who initiated the termination request
  void this.notificationService.createNotification(
    termination_request.sender,
    {
      title: 'Termination Request Accepted',
      scope: NotificationScope.JOB_OFFER,
      message: `${user.firstname} ${user.lastname} accepted your termination request. Reason: ${termination_request.reason}`,
      resource_id: jobOffer.id,
    },
  );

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
      {
        id,
        service_provider: {
          user: {
            id: userId,
          },
        },
      },
    ],
    relations: {
      sender: true,
      service_provider: {
        user: true,
      },
      termination_request: {
        sender: true,
      },
    },
  });

  if (!jobOffer) {
    throw new ForbiddenException(
      ResponseProvider.getFailedResponse({
        message:
          'You cannot reject this termination request. It may not exist or you are not authorized to act on it.',
      }),
    );
  }

  const termination_request = jobOffer.termination_request;

  if (!termination_request) {
    throw new ForbiddenException(
      'A termination request does not exist, Please create one if you no longer wish to continue',
    );
  }

  if (termination_request.status !== TerminationStatus.PENDING) {
    throw new ForbiddenException(
      'Only pending termination requests can be rejected',
    );
  }

  if (termination_request.sender.id === userId) {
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
    }),
    this.conversationRepository.create({
      issue,
    }),
  ];

  await this.conversationRepository.save(issueConversations);

  const newDispute = this.disputeRepo.create({
    job_offer: jobOffer,
    issue,
    sender:
      jobOffer.sender.id === userId
        ? jobOffer.service_provider
        : jobOffer.sender,
    receiver:
      jobOffer.sender.id !== userId
        ? jobOffer.service_provider
        : jobOffer.sender,
  });

  await this.disputeRepo.save(newDispute);

  await this.terminationRequestRepo.save(
    termination_request,
  );

  // Notify the person who initiated the termination request
  void this.notificationService.createNotification(
    termination_request.sender,
    {
      title: 'Termination Request Rejected',
      scope: NotificationScope.JOB_OFFER,
      message: `${user.firstname} ${user.lastname} rejected your termination request. Reason: ${termination_request.reason}. A dispute has been opened for this job offer.`,
      resource_id: jobOffer.id,
    },
  );

  return ResponseProvider.getSuccessResponse({
    data: {
      termination_request,
    },
    message: 'Termination request rejected successfully',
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
        userType: wallet.user.user_type as unknown as WalletType,
        type: TransactionType.CREDIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Credit: Escrow receives the project budget
      const escrowDebit = this.transactionRepository.create({
        amount: budget,
        purpose: TransactionPurpose.ESCROW_RELEASE,
        userType: WalletType.SYSTEM,
        type: TransactionType.DEBIT,
        job_offer: jobOffer,
        currency: 'NGN',
      });

      // Save all 4 transactions atomically
      await manager.save([offerTransaction, escrowDebit]);
    });
  }

  private async createWorkerEarning(
    userId: string,
    budget: number,
    jobOffer: JobOffersEntity,
  ) {
    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException(
        ResponseProvider.generateFailedResponse('Service provider not found.'),
      );
    }

    return this.earningsService.create(user, {
      amount: budget,
      source: EarningSource.JOB_OFFER,
      source_id: jobOffer.id,
      title: 'Job Payment',
      description: `Earnings from completing the job "${jobOffer.project_title}".`,
    });
  }
}
