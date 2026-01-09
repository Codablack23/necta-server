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
    const jobs = await this.jobPostingRepo.find({ relations: ['sender'] });
    return ResponseProvider.getSuccessResponse({
      message: 'Job postings retrieved successfully',
      data: { jobs },
    });
  }

  // -------- GET ONE JOB --------
  async findOne(id: string) {
    const job = await this.jobPostingRepo.findOne({
      where: { id },
      relations: ['sender', 'applications'],
    });
    if (!job) throw new NotFoundException('Job not found');

    return ResponseProvider.getSuccessResponse({
      message: 'Job posting retrieved successfully',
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

  // -------- GET JOB APPLICATIONS --------
  async getApplications(jobId: string) {
    const applications = await this.applicationRepo.find({
      where: { job_posting: { id: jobId } },
      relations: ['applicant'],
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Applications retrieved successfully',
      data: { applications },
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
  // Get job postings by logged-in user
  async findByUser(userId: string) {
    const jobs = await this.jobPostingRepo.find({
      where: { sender: { id: userId } },
      relations: ['applications'],
      order: { created_at: 'DESC' },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Your job postings retrieved successfully',
      data: { jobs },
    });
  }
}
