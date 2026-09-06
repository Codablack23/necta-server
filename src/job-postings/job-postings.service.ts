import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { JobPostingEntity } from 'src/entities/job_posting.entity';
import {
  JobPostingApplicationEntity,
  JobPostingApplicationStatus,
} from 'src/entities/job_posting_application.entity';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import {
  CreateJobPostingDto,
  ApplyJobPostingDto,
} from './dto/create-job-posting.dto';
import { JobOfferStatus, JobPostingStatus } from 'src/types';
import { WalletEntity } from 'src/entities/wallet.entity';
import {
  TransactionEntity,
  TransactionPurpose,
  TransactionType,
  WalletType,
} from 'src/entities/transactions.entity';
import { JOB_OFFER_FEE } from 'src/constants';
import { UpdateJobPostingDto } from './dto/update-job-posting.dto';
import { ApplicationResumeEntity } from 'src/entities/resumes.entity';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { MilestoneEntity } from 'src/entities/milestones.entity';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { NotificationsService } from 'src/notifications/notifications.service';
import {
  ServiceProviderEntity,
  ServiceProviderType,
} from 'src/entities/service_providers.entity';
import { NotificationScope } from 'src/entities/user-notification.entity';
import { JobPostSkillEntity } from 'src/entities/job_post_skills.entity';
import { JobLocationEntity } from 'src/entities/job_location.entity';
import { ProjectFileEntity } from 'src/entities/project_files.entity';
import { ConversationParticipantEntity } from 'src/entities/participants.entity';

@Injectable()
export class JobPostingsService {
  constructor(
    @InjectRepository(JobPostingEntity)
    private readonly jobPostingRepo: Repository<JobPostingEntity>,

    @InjectRepository(JobPostingApplicationEntity)
    private readonly applicationRepo: Repository<JobPostingApplicationEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,

    @InjectRepository(WalletEntity)
    private readonly walletRepository: Repository<WalletEntity>,

    @InjectRepository(JobOffersEntity)
    private jobOfferRepository: Repository<JobOffersEntity>,

    @InjectRepository(ConversationEntity)
    private conversationRepository: Repository<ConversationEntity>,

    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,

    @InjectRepository(MilestoneEntity)
    private milestoneRepository: Repository<MilestoneEntity>,

    @InjectRepository(JobPostSkillEntity)
    private jobPostingSkillRepo: Repository<JobPostSkillEntity>,

    @InjectRepository(TransactionEntity)
    private transactionRepository: Repository<TransactionEntity>,

    @InjectRepository(ApplicationResumeEntity)
    private readonly applicationResumeRepo: Repository<ApplicationResumeEntity>,

    @InjectRepository(ServiceProviderEntity)
    private readonly serviceProviderRepo: Repository<ServiceProviderEntity>,

    // Inject the DataSource to use for manual transactions
    @InjectDataSource()
    private dataSource: DataSource,

    private notificationService: NotificationsService,
  ) {}

  // -------- CREATE JOB POSTING --------
  async create(_dto: CreateJobPostingDto, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      const jobPostSkillRepo = manager.getRepository(JobPostSkillEntity);
      const jobLocationRepo = manager.getRepository(JobLocationEntity);
      const milestoneRepo = manager.getRepository(MilestoneEntity);

      // Load user
      const user = await manager.findOne(UserEntity, {
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException(
          ResponseProvider.generateFailedResponse('User not found.'),
        );
      }

      const { skills, location, milestones, ...dto } = _dto;
      const projectFiles = dto.project_files ?? [];

      // Validate milestone budget
      if (milestones?.length) {
        const totalMilestoneBudget = milestones.reduce(
          (sum, milestone) => sum + milestone.budget,
          0,
        );

        if (totalMilestoneBudget > dto.project_budget) {
          throw new UnprocessableEntityException(
            ResponseProvider.getFailedResponse({
              message:
                'Total milestone budgets cannot exceed the project budget.',
            }),
          );
        }
      }

      // Create job posting
      const job = manager.create(JobPostingEntity, {
        ...dto,
        sender: user,
      });

      const newJobPosting = await manager.save(job);

      // Create skills
      if (skills?.length) {
        await jobPostSkillRepo.save(
          skills.map((name) =>
            jobPostSkillRepo.create({
              name,
              job_post: newJobPosting,
            }),
          ),
        );
      }

      // Create location
      if (location) {
        await jobLocationRepo.save(
          jobLocationRepo.create({
            ...location,
            job_posting: newJobPosting,
          }),
        );
      }

      // Create milestones
      if (milestones?.length) {
        await milestoneRepo.save(
          milestones.map((milestone) =>
            milestoneRepo.create({
              ...milestone,
              job_post: newJobPosting,
            }),
          ),
        );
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
            job_post: newJobPosting,
          }),
        );

        await manager.save(ProjectFileEntity, newProjectFiles);
      }

      return ResponseProvider.getSuccessResponse({
        message: 'Job posting created successfully.',
        data: {
          job: newJobPosting,
        },
      });
    });
  }
  async updateJobPosting(
    jobPostingId: string,
    _dto: UpdateJobPostingDto,
    userId: string,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const jobPosting = await manager.findOne(JobPostingEntity, {
        where: {
          id: jobPostingId,
          sender: {
            id: userId,
          },
        },
        relations: {
          location: true,
          milestones: true,
          project_files: true,
          skills: true,
        },
      });

      if (!jobPosting) {
        throw new NotFoundException(
          ResponseProvider.getFailedResponse({
            message: 'Job posting does not exist.',
          }),
        );
      }

      const { skills, location, milestones, project_files, ...dto } = _dto;

      // Validate milestones
      if (milestones !== undefined) {
        const projectBudget = dto.project_budget ?? jobPosting.project_budget;

        const totalMilestoneBudget = milestones.reduce(
          (sum, milestone) => sum + milestone.budget,
          0,
        );

        if (totalMilestoneBudget > projectBudget) {
          throw new UnprocessableEntityException(
            ResponseProvider.getFailedResponse({
              message:
                'Total milestone budgets cannot exceed the project budget.',
            }),
          );
        }
      }

      // Update main job posting
      manager.merge(JobPostingEntity, jobPosting, dto);

      const updatedJob = await manager.save(jobPosting);

      // ----------------------------------------
      // Replace skills
      // ----------------------------------------

      if (skills !== undefined) {
        const oldSkills = await manager.find(JobPostSkillEntity, {
          where: {
            job_post: {
              id: jobPosting.id,
            },
          },
        });

        if (oldSkills.length) {
          await manager.remove(JobPostSkillEntity, oldSkills);
        }

        if (skills.length) {
          const newSkills = skills.map((name) =>
            manager.create(JobPostSkillEntity, {
              name,
              job_post: updatedJob,
            }),
          );

          await manager.save(JobPostSkillEntity, newSkills);
        }
      }

      if (location !== undefined) {
        const oldLocation = await manager.findOne(JobLocationEntity, {
          where: {
            id: jobPosting.location.id,
          },
        });

        if (oldLocation) {
          // Detach old location from job posting first
          jobPosting.location = null;
          await manager.save(JobPostingEntity, jobPosting);

          // Now it is safe to delete
          await manager.remove(JobLocationEntity, oldLocation);
        }

        // Create new location
        const newLocation = manager.create(JobLocationEntity, {
          ...location,
        });

        const savedLocation = await manager.save(
          JobLocationEntity,
          newLocation,
        );

        // Attach new location
        jobPosting.location = savedLocation;

        await manager.save(JobPostingEntity, jobPosting);
      }

      // ----------------------------------------
      // Replace milestones
      // ----------------------------------------

      if (milestones !== undefined) {
        const oldMilestones = await manager.find(MilestoneEntity, {
          where: {
            job_post: {
              id: jobPosting.id,
            },
          },
        });

        if (oldMilestones.length) {
          await manager.remove(MilestoneEntity, oldMilestones);
        }

        if (milestones.length) {
          const newMilestones = milestones.map((milestone) =>
            manager.create(MilestoneEntity, {
              ...milestone,
              job_post: updatedJob,
            }),
          );

          await manager.save(MilestoneEntity, newMilestones);
        }
      }

      // ----------------------------------------
      // Replace project files
      // ----------------------------------------

      if (project_files !== undefined) {
        const oldFiles = await manager.find(ProjectFileEntity, {
          where: {
            job_post: {
              id: jobPosting.id,
            },
          },
        });

        if (oldFiles.length) {
          await manager.remove(ProjectFileEntity, oldFiles);
        }

        if (project_files.length) {
          const newFiles = project_files.map((file) =>
            manager.create(ProjectFileEntity, {
              ...file,
              job_post: updatedJob,
            }),
          );

          await manager.save(ProjectFileEntity, newFiles);
        }
      }

      return ResponseProvider.getSuccessResponse({
        message: 'Job posting updated successfully.',
        data: {
          job: updatedJob,
        },
      });
    });
  }

  // -------- GET ALL JOB POSTINGS --------
  async findAll(user: Partial<UserEntity>) {
    console.log({ user });

    const jobRes = await this.jobPostingRepo.find({
      // where: {
      //   target: user.account_type,
      // },
      relations: {
        sender: {
          kyc: true,
        },
        skills: true,
        applications: true,
      },
      order: {
        created_at: 'DESC',
      },
    });

    const jobs = jobRes.map((item) => {
      return {
        ...item,
        no_of_applications: item.applications.length,
        sender: {
          ...item.sender,
          is_verified: item.sender.kyc?.is_verified,
        },
      };
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Job postings retrieved successfully',
      data: { jobs },
    });
  }

  async findOne(id: string) {
    const job = await this.jobPostingRepo.findOne({
      where: {
        id,
      },
      relations: {
        applications: {
          applicant: {
            user: true,
          },
        },
        milestones: true,
        project_files: true,
        location: true,
        skills: true,
        sender: {
          kyc: true,
        },
      },
    });
    if (!job) throw new NotFoundException('Job not found');

    const job_details = {
      ...job,
      sender: {
        ...job.sender,
        is_verified: job.sender.kyc?.is_verified ?? false,
      },
      applications: job.applications.map((application) => ({
        ...application,
        applicant: {
          ...(application.applicant ?? application.applicant),
          is_verified: application.applicant.user.kyc?.is_verified ?? false,
          id: application.applicant.id,
        },
      })),
    };

    return ResponseProvider.getSuccessResponse({
      message: 'Job posting retrieved successfully',
      data: { job: job_details },
    });
  }
  async closeJobPosting(userId: string, id: string) {
    return this.dataSource.transaction(async (manager) => {
      // Fetch job with all relations

      const jobPostingRepo = manager.getRepository(JobPostingEntity);

      const job = await jobPostingRepo.findOne({
        where: {
          id,
          sender: {
            id: userId,
          },
        },
      });

      if (!job) {
        throw new NotFoundException(
          ResponseProvider.getFailedResponse({
            message: 'Job Posting not found',
          }),
        );
      }

      if (job.status !== JobPostingStatus.OPEN) {
        throw new ForbiddenException(
          ResponseProvider.getFailedResponse({
            message: 'Job Posting has already been closed',
          }),
        );
      }

      // Update job status
      job.status = JobPostingStatus.CLOSED;
      await manager.save(job);

      return ResponseProvider.getSuccessResponse({
        message: 'Job posting closed successfully',
        data: { job },
      });
    });
  }

  // -------- APPLY FOR JOB --------
  async apply(jobId: string, userId: string, dto: ApplyJobPostingDto) {
    const job = await this.jobPostingRepo.findOne({
      where: {
        id: jobId,
      },
      relations: ['sender'],
    });

    if (!job) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Job posting not found.',
        }),
      );
    }

    // User cannot apply to their own job
    if (job.sender.id === userId) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'You cannot apply to your own job.',
        }),
      );
    }

    // Check if the user has already applied
    const existing = await this.applicationRepo.findOne({
      where: {
        job_posting: {
          id: jobId,
        },
        applicant: {
          id: userId,
        },
      },
    });

    if (existing) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'You have already applied to this job.',
        }),
      );
    }

    // Professional applicants must provide a resume
    if (
      job.target === ServiceProviderType.PROFESSIONAL &&
      (!dto.resumes || dto.resumes.length === 0)
    ) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'Please upload your resume.',
        }),
      );
    }

    // ----------------------------------------
    // Load the actual service provider
    // ----------------------------------------

    const serviceProvider = await this.serviceProviderRepo.findOne({
      where: {
        user: {
          id: userId,
        },
      },
      relations: ['user'],
    });

    if (!serviceProvider) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Service provider profile not found.',
        }),
      );
    }

    // ----------------------------------------
    // Create application
    // ----------------------------------------

    const application = this.applicationRepo.create({
      job_posting: job,
      applicant: serviceProvider,
      message: dto.message,
    });

    const newApplication = await this.applicationRepo.save(application);

    // ----------------------------------------
    // Save resumes
    // ----------------------------------------

    if (dto.resumes?.length) {
      const resumes = dto.resumes.map((item) =>
        this.applicationResumeRepo.create({
          ...item,
          application: newApplication,
        }),
      );

      await this.applicationResumeRepo.save(resumes);
    }

    // ----------------------------------------
    // Notify job owner
    // ----------------------------------------

    const applicantUser = serviceProvider.user;

    if (applicantUser) {
      void this.notificationService
        .createNotification(job.sender, {
          scope: NotificationScope.JOB_POSTING,
          title: 'New Job Application',
          message: `You have a new application for your job post ${job.project_title} from ${applicantUser.firstname} ${applicantUser.lastname}.`,
          resource_id: job.id,
        })
        .catch((err) => {
          console.error(err);
        });
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Application submitted successfully.',
      data: {
        application: newApplication,
      },
    });
  }
  async getApplications(jobId: string) {
    const applications = await this.applicationRepo.find({
      where: { job_posting: { id: jobId } },
      relations: {
        resumes: true,
        applicant: {
          user: {
            kyc: true,
          },
        },
      },
    });

    const formatted = applications.map((application) => ({
      ...application,
    }));

    return ResponseProvider.getSuccessResponse({
      message: 'Applications retrieved successfully',
      data: { applications: formatted },
    });
  }

  // -------- ACCEPT APPLICATION --------
  async acceptApplication(
    jobId: string,
    applicationId: string,
    userId: string,
  ) {
    return this.dataSource.transaction(async (manager) => {
      const applicationRepo = manager.getRepository(
        JobPostingApplicationEntity,
      );
      const jobRepo = manager.getRepository(JobPostingEntity);
      const jobOfferRepo = manager.getRepository(JobOffersEntity);
      const milestoneRepo = manager.getRepository(MilestoneEntity);
      const locationRepo = manager.getRepository(JobLocationEntity);

      const job = await jobRepo.findOne({
        where: {
          id: jobId,
        },
        relations: {
          sender: true,
        },
      });

      // Lock application
      const application = await applicationRepo.findOne({
        where: {
          id: applicationId,
        },
        relations: {
          applicant: {
            user: true,
          },
        },
      });

      if (!job) {
        throw new NotFoundException(
          ResponseProvider.generateFailedResponse('Job posting not found.'),
        );
      }
      if (!application) {
        throw new NotFoundException(
          ResponseProvider.generateFailedResponse('Application not found.'),
        );
      }

      // Ensure client owns the posting
      if (job.sender.id !== userId) {
        throw new ForbiddenException(
          ResponseProvider.generateFailedResponse(
            'You are not authorized to accept applications for this job.',
          ),
        );
      }

      // Prevent accepting another application
      if (job.status === JobPostingStatus.CLOSED) {
        throw new BadRequestException(
          ResponseProvider.generateFailedResponse(
            'This job posting has already been closed.',
          ),
        );
      }

      // Make sure application is still pending
      if (application.status !== JobPostingApplicationStatus.PENDING) {
        throw new BadRequestException(
          ResponseProvider.generateFailedResponse(
            'This application can no longer be accepted.',
          ),
        );
      }

      // Accept application
      application.status = JobPostingApplicationStatus.ACCEPTED;

      // Close posting
      job.status = JobPostingStatus.CLOSED;

      await applicationRepo.save(application);
      await jobRepo.save(job);

      // ----------------------------------------
      // Create Job Offer
      // ----------------------------------------

      const jobOffer = jobOfferRepo.create({
        project_title: job.project_title,
        project_budget: job.project_budget,
        project_description: job.project_description,
        project_location: job.project_location,
        service_provider: application.applicant,
        project_files: job.project_files,
        start_date: job.start_date,
        end_date: job.end_date,
        payment_type: job.payment_type,
        sender: job.sender,
        status: JobOfferStatus.ACCEPTED,
        job_posting: job,
      });

      const savedJobOffer = await manager.save(jobOffer);

      /*
       * Create Conversation
       */
      const newConversation = manager.create(ConversationEntity, {
        job_offer: savedJobOffer,
      });

      await manager.save(ConversationEntity, newConversation);

      /*
       * Create Participants
       */
      const participants = [
        manager.create(ConversationParticipantEntity, {
          user: application.applicant.user,
          conversation: newConversation,
        }),
        manager.create(ConversationParticipantEntity, {
          user: job.sender,
          conversation: newConversation,
        }),
      ];

      await manager.save(ConversationParticipantEntity, participants);

      // ----------------------------------------
      // Copy location
      // ----------------------------------------

      if (job.location) {
        const jobOfferLocation = locationRepo.create({
          place_id: job.location.place_id,
          name: job.location.name,
          address: job.location.address,
          latitude: job.location.latitude,
          longitude: job.location.longitude,
          job_offer: savedJobOffer,
        });

        await locationRepo.save(jobOfferLocation);
      }

      // ----------------------------------------
      // Copy milestones
      // ----------------------------------------

      if (job.milestones?.length) {
        const milestones = job.milestones.map((milestone) =>
          milestoneRepo.create({
            start_date: milestone.start_date,
            description: milestone.description,
            budget: milestone.budget,
            end_date: milestone.end_date,
            job_offer: savedJobOffer,
          }),
        );

        await milestoneRepo.save(milestones);
      }

      // ----------------------------------------
      // Notify provider
      // ----------------------------------------

      void this.notificationService
        .createNotification(application.applicant.user, {
          scope: NotificationScope.JOB_OFFER,
          title: 'Application Accepted',
          message: `Congratulations, ${job.sender.firstname} accepted your application for "${job.project_title}, you will be informed when the client begins the project".`,
          resource_id: savedJobOffer.id,
        })
        .catch((err) => {
          console.error(err);
        });

      return ResponseProvider.getSuccessResponse({
        message: 'Application accepted successfully.',
        data: {
          application,
          job_offer: savedJobOffer,
        },
      });
    });
  }
  async findByUser(userId: string) {
    const jobs = await this.jobPostingRepo.find({
      where: {
        sender: {
          id: userId,
        },
      },
      relations: {
        skills: true,
        applications: true,
      },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Your job postings retrieved successfully',
      data: { jobs },
    });
  }
  async getUserJobPostingStats(userId: string) {
    const total_jobs_posted = await this.jobPostingRepo.count({
      where: {
        sender: {
          id: userId,
        },
      },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Your job postings retrieved successfully',
      data: { total_jobs_posted },
    });
  }
  private async createPostingTransactions(
    userId: string,
    budget: number,
    jobPosting?: JobPostingEntity,
    jobOffer?: JobOffersEntity,
    manager?: EntityManager, // optional, falls back to dataSource.manager
  ) {
    const dbManager = manager ?? this.dataSource.manager;

    // Fetch wallet
    const wallet = await dbManager.findOne(WalletEntity, {
      where: { user: { id: userId } },
      relations: { transactions: true, user: true },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const systemChargeAmount = budget * JOB_OFFER_FEE;

    // Create transactions
    const offerTransaction = dbManager.create(TransactionEntity, {
      amount: budget,
      wallet,
      purpose: TransactionPurpose.ESCROW,
      userType: wallet.user.user_type as unknown as WalletType,
      type: TransactionType.DEBIT,
      job_posting: jobPosting,
      job_offer: jobOffer,
      currency: 'NGN',
    });

    const chargeTransaction = dbManager.create(TransactionEntity, {
      amount: systemChargeAmount,
      wallet,
      purpose: TransactionPurpose.CHARGE,
      userType: wallet.user.user_type as unknown as WalletType,
      type: TransactionType.DEBIT,
      job_posting: jobPosting,
      job_offer: jobOffer,
      currency: 'NGN',
    });

    const escrowCredit = dbManager.create(TransactionEntity, {
      amount: budget,
      purpose: TransactionPurpose.ESCROW,
      userType: WalletType.SYSTEM,
      type: TransactionType.CREDIT,
      job_posting: jobPosting,
      job_offer: jobOffer,
      currency: 'NGN',
    });

    const platformCredit = dbManager.create(TransactionEntity, {
      amount: systemChargeAmount,
      purpose: TransactionPurpose.FUNDING,
      userType: WalletType.SYSTEM,
      type: TransactionType.CREDIT,
      job_posting: jobPosting,
      job_offer: jobOffer,
      currency: 'NGN',
    });

    // Save all 4 transactions atomically
    await dbManager.save([
      offerTransaction,
      chargeTransaction,
      escrowCredit,
      platformCredit,
    ]);
  }
  private async reversePostingTransactions(
    userId: string,
    budget: number,
    jobPosting?: JobPostingEntity,
    manager?: EntityManager, // optional manager for transaction reuse
  ) {
    const dbManager = manager ?? this.dataSource.manager;

    // Fetch wallet with user
    const wallet = await dbManager.findOne(WalletEntity, {
      where: { user: { id: userId } },
      relations: { transactions: true, user: true },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    // Create refund transaction: Credit back to client
    const refundTransaction = dbManager.create(TransactionEntity, {
      amount: budget,
      wallet,
      purpose: TransactionPurpose.REFUND,
      userType: wallet.user.user_type as unknown as WalletType,
      type: TransactionType.CREDIT,
      job_posting: jobPosting,
      currency: 'NGN',
    });

    // Debit system escrow: Release the funds from escrow
    const escrowDebit = dbManager.create(TransactionEntity, {
      amount: budget,
      purpose: TransactionPurpose.ESCROW_RELEASE,
      userType: WalletType.SYSTEM,
      type: TransactionType.DEBIT,
      job_posting: jobPosting,
      currency: 'NGN',
    });

    // Save both transactions atomically
    await dbManager.save([refundTransaction, escrowDebit]);
  }
}
