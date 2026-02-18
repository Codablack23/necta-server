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
  AcceptApplicationDto,
} from './dto/create-job-posting.dto';
import { JobPostingStatus } from 'src/types';
import { WalletEntity } from 'src/entities/wallet.entity';
import {
  TransactionEntity,
  TransactionPurpose,
  TransactionType,
  UserType,
} from 'src/entities/transactions.entity';
import { JOB_OFFER_FEE } from 'src/constants';
import { UpdateJobPostingDto } from './dto/update-job-posting.dto';
import { ApplicationResumeEntity } from 'src/entities/resumes.entity';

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

    @InjectRepository(TransactionEntity)
    private readonly transactionRepository: Repository<TransactionEntity>,

    @InjectRepository(ApplicationResumeEntity)
    private readonly applicationResumeRepo: Repository<ApplicationResumeEntity>,

    // Inject the DataSource to use for manual transactions
    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  // -------- CREATE JOB POSTING --------
  async create(dto: CreateJobPostingDto, userId: string) {
    return this.dataSource.transaction(async (manager) => {
      // 1️⃣ Load user
      const user = await manager.findOne(UserEntity, { where: { id: userId } });
      if (!user) throw new NotFoundException('User not found');

      // 2️⃣ Load wallet
      const wallet = await manager.findOne(WalletEntity, {
        where: { user: { id: user.id } },
      });
      if (!wallet) {
        throw new BadRequestException(
          ResponseProvider.getFailedResponse({
            message: 'You must create a wallet before posting a job.',
          }),
        );
      }

      // 3️⃣ Check milestone total (if provided)
      if (dto.milestones?.length) {
        const totalMilestoneBudget = dto.milestones.reduce(
          (sum, m) => sum + m.budget,
          0,
        );

        if (totalMilestoneBudget > dto.project_budget) {
          throw new UnprocessableEntityException(
            ResponseProvider.getFailedResponse({
              message:
                'Total milestone budgets cannot exceed the project budget',
            }),
          );
        }
      }

      // // 4️⃣ Check balance
      // const systemChargeAmount = dto.project_budget * JOB_OFFER_FEE;
      // const totalAmount = dto.project_budget + systemChargeAmount;
      // if (!wallet.canWithdraw(totalAmount)) {
      //   throw new UnprocessableEntityException(
      //     ResponseProvider.getFailedResponse({
      //       message: 'Insufficient balance to post this job.',
      //     }),
      //   );
      // }

      // 5️⃣ Create job posting
      const job = manager.create(JobPostingEntity, {
        ...dto,
        sender: user,
      });
      const newJobPosting = await manager.save(job);

      // // 6️⃣ Create offer transactions
      // await this.createPostingTransactions(
      //   user.id,
      //   dto.project_budget,
      //   newJobPosting,
      //   manager,
      // );

      return ResponseProvider.getSuccessResponse({
        message: 'Job posting created successfully',
        data: { job: newJobPosting },
      });
    });
  }

  async updateJobPosting(
    jobPostingId: string,
    dto: UpdateJobPostingDto,
    userId: string,
  ) {
    return this.dataSource.transaction(async (manager) => {
      // 1️⃣ Load user
      const user = await manager.findOne(UserEntity, { where: { id: userId } });
      if (!user) throw new NotFoundException('User not found');

      // 2️⃣ Load job posting
      const jobPosting = await manager.findOne(JobPostingEntity, {
        where: { id: jobPostingId, sender: { id: userId } },
        relations: ['sender'],
      });

      if (!jobPosting) {
        throw new NotFoundException(
          ResponseProvider.getFailedResponse({
            message: 'Job Posting does not exist',
          }),
        );
      }

      // 3️⃣ Load wallet
      const wallet = await manager.findOne(WalletEntity, {
        where: { user: { id: userId } },
      });

      if (!wallet) {
        throw new BadRequestException(
          ResponseProvider.getFailedResponse({
            message: 'You must create a wallet before updating a job posting',
          }),
        );
      }

      const oldBudget = jobPosting.project_budget;
      const newBudget = dto.project_budget;

      // 4️⃣ Check milestone total
      if (dto.milestones?.length) {
        const totalMilestoneBudget = dto.milestones.reduce(
          (sum, m) => sum + m.budget,
          0,
        );

        if (totalMilestoneBudget > newBudget) {
          throw new UnprocessableEntityException(
            ResponseProvider.getFailedResponse({
              message:
                'Total milestone budgets cannot exceed the project budget',
            }),
          );
        }
      }

      // 5️⃣ Handle budget decrease (refund client)
      if (newBudget < oldBudget) {
        const refundAmount = oldBudget - newBudget;
        await this.reversePostingTransactions(
          userId,
          refundAmount,
          jobPosting,
          manager,
        );
      }

      // 6️⃣ Handle budget increase (charge client)
      if (newBudget > oldBudget) {
        const extraAmount = newBudget - oldBudget;
        const extraSystemFee = extraAmount * JOB_OFFER_FEE;
        const totalExtra = extraAmount + extraSystemFee;

        if (!wallet.canWithdraw(totalExtra)) {
          throw new UnprocessableEntityException(
            ResponseProvider.getFailedResponse({
              message: 'Insufficient balance to increase the job budget.',
            }),
          );
        }

        // Charge extra amount
        await this.createPostingTransactions(
          userId,
          extraAmount,
          jobPosting,
          manager,
        );
      }

      // 7️⃣ Update job posting
      manager.merge(JobPostingEntity, jobPosting, dto);
      const updatedJob = await manager.save(jobPosting);

      return ResponseProvider.getSuccessResponse({
        message: 'Job posting updated successfully',
        data: { job: updatedJob },
      });
    });
  }

  // -------- GET ALL JOB POSTINGS --------
  async findAll() {
    const jobRes = await this.jobPostingRepo.find({
      relations: {
        sender: {
          client_profile: true,
          kyc: true,
        },
        applications: true,
      },
    });

    const jobs = jobRes.map((item) => {
      return {
        ...item,
        skills: item.skills?.split(','),
        no_of_applications: item.applications.length,
        sender: {
          ...item.sender.client_profile,
          is_verified: item.sender.kyc.is_verified,
        },
      };
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Job postings retrieved successfully',
      data: { jobs },
    });
  }

  async findOne(id: string) {
    const job = await this.jobPostingRepo
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.sender', 'sender')
      .leftJoinAndSelect('sender.client_profile', 'client_profile')
      .leftJoinAndSelect('sender.kyc', 'sender_kyc')

      .leftJoinAndSelect('job.applications', 'application')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.resumes', 'resumes')
      .leftJoinAndSelect('applicant.worker_profile', 'worker_profile')
      .leftJoinAndSelect('applicant.contractor_profile', 'contractor_profile')
      .leftJoinAndSelect('applicant.kyc', 'applicant_kyc')

      .where('job.id = :id', { id })
      .getOne();

    if (!job) throw new NotFoundException('Job not found');

    const job_details = {
      ...job,
      skills: job.skills?.split(','),
      sender: {
        ...job.sender.client_profile,
        is_verified: job.sender.kyc?.is_verified ?? false,
      },
      applications: job.applications.map((application) => ({
        ...application,
        applicant: {
          ...(application.applicant.worker_profile ??
            application.applicant.contractor_profile),
          is_verified: application.applicant.kyc?.is_verified ?? false,
          id: application.applicant.id,
        },
      })),
    };

    return ResponseProvider.getSuccessResponse({
      message: 'Job posting retrieved successfully',
      data: { job: job_details },
    });
  }
  async closeJobPosting(id: string) {
    return this.dataSource.transaction(async (manager) => {
      // Fetch job with all relations
      const job = await manager
        .getRepository(JobPostingEntity)
        .createQueryBuilder('job')
        .leftJoinAndSelect('job.sender', 'sender')
        .leftJoinAndSelect('sender.client_profile', 'client_profile')
        .leftJoinAndSelect('sender.kyc', 'sender_kyc')
        .leftJoinAndSelect('job.applications', 'application')
        .leftJoinAndSelect('application.applicant', 'applicant')
        .leftJoinAndSelect('applicant.worker_profile', 'worker_profile')
        .leftJoinAndSelect('applicant.contractor_profile', 'contractor_profile')
        .leftJoinAndSelect('applicant.kyc', 'applicant_kyc')
        .where('job.id = :id', { id })
        .getOne();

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

      // // Reverse related transactions using same transaction manager
      // await this.reversePostingTransactions(
      //   job.sender.id,
      //   job.project_budget,
      //   job,
      //   manager,
      // );

      return ResponseProvider.getSuccessResponse({
        message: 'Job posting closed successfully',
        data: { job },
      });
    });
  }

  // -------- APPLY FOR JOB --------
  async apply(jobId: string, userId: string, dto: ApplyJobPostingDto) {
    const job = await this.jobPostingRepo.findOne({
      where: { id: jobId },
      relations: ['sender'],
    });
    if (!job) throw new NotFoundException('Job not found');
    if (job.sender.id === userId)
      throw new ForbiddenException('Cannot apply to your own job');

    const existing = await this.applicationRepo.findOne({
      where: { job_posting: { id: jobId }, applicant: { id: userId } },
    });
    if (existing) throw new ForbiddenException('Already applied to this job');

    if (job.target == 'CONTRACTOR' && (!dto.resumes || !dto.resumes.length)) {
      throw new BadRequestException(
        ResponseProvider.getFailedResponse({
          message: 'Please upload your resume',
        }),
      );
    }

    const user = await this.userRepo.findOne({ where: { id: userId } });

    const application = this.applicationRepo.create({
      job_posting: job,
      applicant: user,
      message: dto.message,
    });
    const newApplication = await this.applicationRepo.save(application);

    await this.applicationResumeRepo.save(
      dto.resumes.map((item) => {
        return this.applicationResumeRepo.create({
          ...item,
          application: newApplication,
        });
      }),
    );

    return ResponseProvider.getSuccessResponse({
      message: 'Application submitted successfully',
      data: { application },
    });
  }
  async getApplications(jobId: string) {
    const applications = await this.applicationRepo
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.applicant', 'user')
      .leftJoinAndSelect('application.resumes', 'resumes')
      .leftJoinAndSelect('user.contractor_profile', 'contractor_profile')
      .leftJoinAndSelect('user.worker_profile', 'worker_profile')
      .leftJoinAndSelect('user.kyc', 'kyc')
      .where('application.job_posting_id = :jobId', { jobId })
      .getMany();

    const formatted = applications.map((application) => ({
      ...application,
      applicant: {
        account_type: application.applicant.account_type,
        email: application.applicant.email,
        ...(application.applicant.contractor_profile ??
          application.applicant.worker_profile),
        is_verified: application.applicant.kyc?.is_verified ?? false,
        service_id: application.applicant.id,
        id: application.applicant.id,
      },
    }));

    return ResponseProvider.getSuccessResponse({
      message: 'Applications retrieved successfully',
      data: { applications: formatted },
    });
  }

  // -------- ACCEPT APPLICATION --------
  async acceptApplication(jobId: string, dto: AcceptApplicationDto) {
    const application = await this.applicationRepo.findOne({
      where: { id: dto.application_id },
      relations: ['job_posting', 'applicant'],
    });
    if (!application) throw new NotFoundException('Application not found');

    application.job_posting.status = JobPostingStatus.CLOSED;
    await this.jobPostingRepo.save(application.job_posting);

    // Optional: mark all other applications as rejected
    await this.applicationRepo
      .createQueryBuilder()
      .update(JobPostingApplicationEntity)
      .set({ status: JobPostingApplicationStatus.REJECTED })
      .where('job_posting_id = :jobId AND id != :applicationId', {
        jobId,
        applicationId: dto.application_id,
      })
      .execute();

    application.status = JobPostingApplicationStatus.ACCEPTED;
    await this.applicationRepo.save(application);

    return ResponseProvider.getSuccessResponse({
      message: 'Application accepted successfully',
      data: { application },
    });
  }
  async findByUser(userId: string) {
    const jobs = await this.jobPostingRepo
      .createQueryBuilder('job')
      .leftJoinAndSelect('job.applications', 'application')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('applicant.worker_profile', 'worker_profile')
      .leftJoinAndSelect('applicant.contractor_profile', 'contractor_profile')
      .leftJoinAndSelect('applicant.kyc', 'applicant_kyc')
      .where('job.sender_id = :userId', { userId })
      .orderBy('job.created_at', 'DESC')
      .getMany();

    const formatted = jobs.map((job) => ({
      ...job,
      skills: job.skills?.split(','),
      applications: job.applications.map((application) => ({
        ...application,
        applicant: {
          ...application.applicant,
          ...(application.applicant.worker_profile ??
            application.applicant.contractor_profile),
          is_verified: application.applicant.kyc?.is_verified ?? false,
          service_id: application.applicant.id,
        },
      })),
    }));

    return ResponseProvider.getSuccessResponse({
      message: 'Your job postings retrieved successfully',
      data: { jobs: formatted },
    });
  }
  private async createPostingTransactions(
    userId: string,
    budget: number,
    jobPosting?: JobPostingEntity,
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
      userType: wallet.user.account_type as unknown as UserType,
      type: TransactionType.DEBIT,
      job_posting: jobPosting,
      currency: 'NGN',
    });

    const chargeTransaction = dbManager.create(TransactionEntity, {
      amount: systemChargeAmount,
      wallet,
      purpose: TransactionPurpose.CHARGE,
      userType: wallet.user.account_type as unknown as UserType,
      type: TransactionType.DEBIT,
      job_posting: jobPosting,
      currency: 'NGN',
    });

    const escrowCredit = dbManager.create(TransactionEntity, {
      amount: budget,
      purpose: TransactionPurpose.ESCROW,
      userType: UserType.SYSTEM,
      type: TransactionType.CREDIT,
      job_posting: jobPosting,
      currency: 'NGN',
    });

    const platformCredit = dbManager.create(TransactionEntity, {
      amount: systemChargeAmount,
      purpose: TransactionPurpose.FUNDING,
      userType: UserType.SYSTEM,
      type: TransactionType.CREDIT,
      job_posting: jobPosting,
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
      userType: wallet.user.account_type as unknown as UserType,
      type: TransactionType.CREDIT,
      job_posting: jobPosting,
      currency: 'NGN',
    });

    // Debit system escrow: Release the funds from escrow
    const escrowDebit = dbManager.create(TransactionEntity, {
      amount: budget,
      purpose: TransactionPurpose.ESCROW_RELEASE,
      userType: UserType.SYSTEM,
      type: TransactionType.DEBIT,
      job_posting: jobPosting,
      currency: 'NGN',
    });

    // Save both transactions atomically
    await dbManager.save([refundTransaction, escrowDebit]);
  }
}
