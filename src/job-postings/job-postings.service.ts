import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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

@Injectable()
export class JobPostingsService {
  constructor(
    @InjectRepository(JobPostingEntity)
    private readonly jobPostingRepo: Repository<JobPostingEntity>,

    @InjectRepository(JobPostingApplicationEntity)
    private readonly applicationRepo: Repository<JobPostingApplicationEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  // -------- CREATE JOB POSTING --------
  async create(dto: CreateJobPostingDto, userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    const job = this.jobPostingRepo.create({
      ...dto,
      sender: user,
    });

    await this.jobPostingRepo.save(job);

    return ResponseProvider.getSuccessResponse({
      message: 'Job posting created successfully',
      data: { job },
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
      .leftJoinAndSelect('applicant.worker_profile', 'worker_profile')
      .leftJoinAndSelect('applicant.contractor_profile', 'contractor_profile')
      .leftJoinAndSelect('applicant.kyc', 'applicant_kyc')

      .where('job.id = :id', { id })
      .getOne();

    if (!job) throw new NotFoundException('Job not found');

    const job_details = {
      ...job,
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
        },
      })),
    };

    return ResponseProvider.getSuccessResponse({
      message: 'Job posting retrieved successfully',
      data: { job: job_details },
    });
  }
  async closeJobPosting(id: string) {
    const job = await this.jobPostingRepo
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

    if (!job)
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'Job Posting not found',
        }),
      );

    if (job.status != JobPostingStatus.OPEN) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'Job Posting has already been closed',
        }),
      );
    }

    job.status = JobPostingStatus.CLOSED;
    await this.jobPostingRepo.save(job);

    return ResponseProvider.getSuccessResponse({
      message: 'Job posting closed successfully',
      data: { job },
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

    const user = await this.userRepo.findOne({ where: { id: userId } });

    const application = this.applicationRepo.create({
      job_posting: job,
      applicant: user,
      message: dto.message,
    });
    await this.applicationRepo.save(application);

    return ResponseProvider.getSuccessResponse({
      message: 'Application submitted successfully',
      data: { application },
    });
  }
  async getApplications(jobId: string) {
    const applications = await this.applicationRepo
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.applicant', 'user')
      .leftJoinAndSelect('user.contractor_profile', 'contractor_profile')
      .leftJoinAndSelect('user.worker_profile', 'worker_profile')
      .leftJoinAndSelect('user.kyc', 'kyc')
      .where('application.job_posting_id = :jobId', { jobId })
      .getMany();

    const formatted = applications.map((application) => ({
      ...application,
      applicant: {
        id: application.applicant.id,
        account_type: application.applicant.account_type,
        email: application.applicant.email,
        ...(application.applicant.contractor_profile ??
          application.applicant.worker_profile),
        is_verified: application.applicant.kyc?.is_verified ?? false,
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
      applications: job.applications.map((application) => ({
        applicant: {
          ...(application.applicant.worker_profile ??
            application.applicant.contractor_profile),
          is_verified: application.applicant.kyc?.is_verified ?? false,
        },
      })),
    }));

    return ResponseProvider.getSuccessResponse({
      message: 'Your job postings retrieved successfully',
      data: { jobs: formatted },
    });
  }
}
