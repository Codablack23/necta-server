/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, In, Like, Repository } from 'typeorm';

import { UserEntity } from 'src/entities/user.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import { WorkerJobsEntity } from 'src/entities/works.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { AccountType, JobOfferStatus, ServiceListQuery } from 'src/types';
import { WorkerSeeder } from '../seeders/seeders.services';

import {
  AddPastJobDto,
  AddServiceBannerDto,
  AddServiceDescriptionDto,
} from './dto/dto.service';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { WorkerReviews } from 'src/entities/reviews.entity';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { AddServiceAccount } from 'src/onboarding/dto/onboarding.dto';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,

    @InjectRepository(WorkerEntity)
    private workerRepo: Repository<WorkerEntity>,

    @InjectRepository(ContractorEntity)
    private contractorRepo: Repository<ContractorEntity>,

    @InjectRepository(WorkerJobsEntity)
    private jobRepo: Repository<WorkerJobsEntity>,

    @InjectRepository(JobOffersEntity)
    private jobOfferRepo: Repository<JobOffersEntity>,

    @InjectRepository(ConversationEntity)
    private conversationRepo: Repository<ConversationEntity>,

    @InjectRepository(WorkerReviews)
    private workerReviewRepo: Repository<WorkerReviews>,

    private readonly workerSeeder: WorkerSeeder,
  ) {}

  /**
   * Retrieves all worker and contractor services with their profiles and reviews.
   */
  async getAllServices(query: ServiceListQuery) {
    // Use a fallback for search_query to avoid issues with undefined
    const search = query.search_query ? query.search_query.toLowerCase() : '';
    const whereQuery: FindOptionsWhere<UserEntity>[] = [];

    const base = {
      account_type: In([AccountType.CONTRACTOR, AccountType.WORKER]),
    };

    // --- Filter by service_type ---
    if (query.service_type) {
      whereQuery.push(
        {
          ...base,
          contractor_profile: {
            engineering_type: Like(`%${search}%`),
          },
        },
        {
          ...base,
          worker_profile: {
            skills: Like(`%${search}%`),
          },
        },
      );
    }

    // --- General search ---
    if (query.search_query) {
      whereQuery.push(
        { ...base, contractor_profile: { firstname: Like(`%${search}%`) } },
        { ...base, contractor_profile: { lastname: Like(`%${search}%`) } },
        { ...base, worker_profile: { firstname: Like(`%${search}%`) } },
        { ...base, worker_profile: { lastname: Like(`%${search}%`) } },
        { ...base, email: Like(`%${search}%`) },
      );
    }

    const users = await this.userRepo.find({
      where: whereQuery.length ? whereQuery : base,
      relations: {
        contractor_profile: { jobs: true },
        worker_profile: { jobs: true },
        received_reviews: true,
        sent_reviews: true,
        kyc: true,
        received_job_offers: true,
      },
    });

    const services = users.map((user) => {
      const jobOffers = user.received_job_offers || [];
      const totalJobs = jobOffers.length;

      // 1. Calculate completed jobs
      const totalCompletedJob = jobOffers.filter(
        (item) => item.status === JobOfferStatus.COMPLETED,
      ).length;

      // 2. Safe Percentage Calculation (Prevents NaN)
      const percentageCompletion =
        totalJobs > 0 ? Math.round((totalCompletedJob / totalJobs) * 100) : 0;

      return {
        service_type: user.account_type,
        id: user.id,
        job_percentage_completion: percentageCompletion,
        profile: {
          // Merges existing profile data
          ...(user.worker_profile ?? user.contractor_profile),
          reviews: user.received_reviews,
          is_verified: !!user.kyc ? 'Verified' : 'Unverified',
        },
      };
    });

    // 3. Sort by percentage descending
    services.sort(
      (a, b) => b.job_percentage_completion - a.job_percentage_completion,
    );

    return ResponseProvider.getSuccessResponse({
      data: { services },
      message: 'Services retrieved successfully',
    });
  }

  /**
   * Retrieves detailed info for a specific service by user ID.
   * @param id User ID
   */
  async getServiceDetails(id: string, userId: string) {
    const user = await this.userRepo.findOne({
      where: {
        id,
        account_type: In([AccountType.CONTRACTOR, AccountType.WORKER]),
      },
      relations: {
        contractor_profile: { jobs: true },
        worker_profile: { jobs: true },
        sent_reviews: true,
        kyc: true,
        received_job_offers: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Service not found or has been deleted');
    }

    const conversation = await this.conversationRepo.findOne({
      where: {
        initiator: {
          id: userId,
        },
        receiver: {
          id: user.id,
        },
      },
      relations: {
        muted_conversation: true,
        pinned_conversation: true,
        blocked_conversation: true,
        initiator: true,
        receiver: {
          client_profile: true,
          contractor_profile: {
            jobs: true,
          },
          worker_profile: {
            jobs: true,
          },
        },
      },
    });

    const total_reviews = await this.workerReviewRepo.count({
      where: {
        receiver: {
          id: user.id,
        },
      },
    });

    const conversationData = conversation
      ? {
          ...conversation,
          receiver: {
            ...(conversation?.receiver || {}),
            ...(conversation?.receiver?.client_profile ??
              conversation.receiver?.contractor_profile ??
              conversation.receiver?.worker_profile ??
              {}),
          },
        }
      : null;

    const jobOffers = user.received_job_offers || [];
    const totalJobs = jobOffers.length;

    // 1. Calculate completed jobs
    const totalCompletedJob = jobOffers.filter(
      (item) => item.status === JobOfferStatus.COMPLETED,
    ).length;

    // 2. Safe Percentage Calculation (Prevents NaN)
    const job_percentage_completion =
      totalJobs > 0 ? Math.round((totalCompletedJob / totalJobs) * 100) : 0;

    const service_details = {
      ...user,
      conversation_exists: !!conversation,
      job_percentage_completion,
      past_jobs:
        user?.contractor_profile?.jobs ?? user?.worker_profile?.jobs ?? [],
      profile: {
        ...user.contractor_profile,
        ...user.worker_profile,
        is_verified: user.kyc ? 'Verified' : 'Unverified',
      },
      conversation: conversationData,
      total_reviews,
    };

    return ResponseProvider.getSuccessResponse({
      data: { service_details },
      message: 'Service details retrieved successfully',
    });
  }

async addServiceProfile(userId: string, dto: AddServiceAccount) {
  const allowedAccountTypes = [
    AccountType.CONTRACTOR,
    AccountType.WORKER,
  ];

  const user = await this.userRepo.findOne({
    where: { id: userId },
    relations: {
      client_profile: true,
      worker_profile: true,
      contractor_profile: true,
    },
  });

  if (!user) {
    throw new UnauthorizedException(
      ResponseProvider.generateFailedResponse(
        "Sorry you are not logged in",
      ),
    );
  }

  // =========================
  // VALIDATION: allowed types
  // =========================
  const isServiceType = allowedAccountTypes.includes(dto.account_type);

  if (!isServiceType) {
    throw new BadRequestException(
      ResponseProvider.generateFailedResponse(
        `Service account type can only be ${allowedAccountTypes.join(
          " or ",
        )}`,
      ),
    );
  }

  // =========================
  // VALIDATION: existing profile
  // =========================
  const hasServiceProfile = !!(
    user.contractor_profile || user.worker_profile
  );

  if (hasServiceProfile) {
    throw new BadRequestException(
      ResponseProvider.generateFailedResponse(
        `You already have a service account`,
      ),
    );
  }

  console.log({hasServiceProfile,user})

  // =========================
  // DOMAIN VALIDATION
  // =========================

  if (dto.account_type === AccountType.CONTRACTOR) {
    if (
      !dto.engineering_type ||
      dto.engineering_type.trim().length === 0
    ) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          "Engineering type is required for contractor accounts",
        ),
      );
    }
  }

  if (dto.account_type == AccountType.WORKER) {
    if (!dto.skills || !Array.isArray(dto.skills)) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          "Skills are required for worker accounts",
        ),
      );
    }

    if (dto.skills.length < 3) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          "Please provide at least 3 skills",
        ),
      );
    }

    const invalidSkill = dto.skills.some(
      (s) => typeof s !== "string" || s.trim().length === 0,
    );

    if (invalidSkill) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          "All skills must be valid non-empty strings",
        ),
      );
    }
  }

  // =========================
  // CREATE PROFILE
  // =========================

  let profile: any;

  if (dto.account_type == AccountType.CONTRACTOR) {
    const contractor = this.contractorRepo.create({
      firstname: user.client_profile?.firstname,
      lastname: user.client_profile?.lastname,
      phone_number: user.client_profile?.phone_number,
      country: user.client_profile?.country,
      profile_picture: user.client_profile?.profile_picture,
      user,
      engineering_type: dto.engineering_type,
    });

    profile = await this.contractorRepo.save(contractor);
    user.contractor_profile = profile;

  }

  if (dto.account_type === AccountType.WORKER) {
    const workerProfile = this.workerRepo.create({
      firstname: user.client_profile?.firstname,
      lastname: user.client_profile?.lastname,
      phone_number: user.client_profile?.phone_number,
      country: user.client_profile?.country,
      profile_picture: user.client_profile?.profile_picture,
      user,
      skills: dto.skills,
    });

    profile = await this.workerRepo.save(workerProfile);
    user.worker_profile = profile;
  }

  // =========================
  // UPDATE USER
  // =========================


  console.log(profile)

  user.account_type = dto.account_type;
  await this.userRepo.save(user);

  // =========================
  // RESPONSE
  // =========================

  return ResponseProvider.getSuccessResponse({
    message:
      dto.account_type === AccountType.CONTRACTOR
        ? "Experienced professional profile created successfully"
        : "Worker profile created successfully",
    data: {
      profile,
    },
  });
}

  /**
   * Retrieves detailed info for a specific service by user ID.
   * @param id User ID
   */
  async getServiceReviews(workerId: string) {
    const reviewsRes = await this.workerReviewRepo.find({
      where: {
        receiver: {
          id: workerId,
        },
      },
      relations: {
        sender: {
          client_profile: true,
        },
      },
    });

    const reviews = reviewsRes.map((item) => {
      return {
        ...item,
        sender: {
          firstname: item.sender.client_profile.firstname,
          lastname: item.sender.client_profile.lastname,
          avatar: item.sender.client_profile.profile_picture,
        },
      };
    });

    return ResponseProvider.getSuccessResponse({
      data: { reviews },
      message: 'Service details retrieved successfully',
    });
  }

  /**
   * Seeds mock data for workers and contractors using the workerSeeder service.
   */
  async seedServiceList() {
    await this.workerSeeder.seedContractorsAndWorkersFull();
    return ResponseProvider.getSuccessResponse({
      message: 'Service list seeded successfully',
    });
  }

  /**
   * Helper method to fetch both worker and contractor profiles for a user.
   * @param userId ID of the user
   */
  private async findProfile(userId: string) {
    const [worker, contractor] = await Promise.all([
      this.workerRepo.findOne({
        where: { user: { id: userId } },
        relations: { user: true },
      }),
      this.contractorRepo.findOne({
        where: { user: { id: userId } },
        relations: { user: true },
      }),
    ]);
    return { worker, contractor };
  }

  /**
   * Generic profile updater for a specific field.
   * @param userId ID of the user
   * @param field Field to update ('description' or 'banner')
   * @param value New value
   * @param successMessage Message to return on success
   */
  private async updateProfileField(
    userId: string,
    field: 'description' | 'banner',
    value: string,
    successMessage: string,
  ) {
    const { worker, contractor } = await this.findProfile(userId);

    if (worker) {
      worker[field] = value;
      await this.workerRepo.save(worker);
    } else if (contractor) {
      contractor[field] = value;
      await this.contractorRepo.save(contractor);
    } else {
      throw new BadRequestException('Invalid service account');
    }

    return ResponseProvider.getSuccessResponse({ message: successMessage });
  }

  /**
   * Adds a service description to the user's profile.
   */
  async addServiceDescription(userId: string, dto: AddServiceDescriptionDto) {
    return this.updateProfileField(
      userId,
      'description',
      dto.description,
      'Description added successfully',
    );
  }

  /**
   * Updates a service description for the user's profile.
   */
  async updateServiceDescription(
    userId: string,
    dto: AddServiceDescriptionDto,
  ) {
    return this.updateProfileField(
      userId,
      'description',
      dto.description,
      'Description updated successfully',
    );
  }

  /**
   * Adds a service banner to the user's profile.
   */
  async addServiceBanner(userId: string, dto: AddServiceBannerDto) {
    return this.updateProfileField(
      userId,
      'banner',
      dto.banner_url,
      'Banner added successfully',
    );
  }

  /**
   * Updates a service banner on the user's profile.
   */
  async updateServiceBanner(userId: string, dto: AddServiceBannerDto) {
    return this.updateProfileField(
      userId,
      'banner',
      dto.banner_url,
      'Banner updated successfully',
    );
  }

  /**
   * Retrieves a past job entry by ID, or throws if not found.
   */
  private async findPastJob(jobId: string) {
    const job = await this.jobRepo.findOneBy({ id: jobId });
    if (!job) throw new BadRequestException('Job not found');
    return job;
  }

  /**
   * Gets a specific past job entry.
   */
  async getPastJob(jobId: string) {
    const job = await this.findPastJob(jobId);
    return ResponseProvider.getSuccessResponse({
      data: { job },
      message: 'Past job details retrieved successfully',
    });
  }

  /**
   * Adds a past job for either a worker or contractor.
   */
  async addPastJobs(userId: string, dto: AddPastJobDto) {
    const { worker, contractor } = await this.findProfile(userId);

    const job = this.jobRepo.create({
      ...dto,
      worker: worker ?? undefined,
      contractor: contractor ?? undefined,
    });

    await this.jobRepo.save(job);

    return ResponseProvider.getSuccessResponse({
      message: 'Job added successfully',
    });
  }

  /**
   * Deletes a past job by ID.
   */
  async deletePastJobs(jobId: string) {
    const job = await this.findPastJob(jobId);
    await this.jobRepo.delete({ id: job.id });

    return ResponseProvider.getSuccessResponse({
      message: 'Job deleted successfully',
    });
  }

  /**
   * Updates a past job's fields.
   */
  async updatePastJobs(jobId: string, dto: Partial<AddPastJobDto>) {
    const job = await this.findPastJob(jobId);

    Object.assign(job, {
      title: dto.title,
      description: dto.description,
      images: dto.images,
    });

    await this.jobRepo.save(job);

    return ResponseProvider.getSuccessResponse({
      data: dto,
      message: 'Job updated successfully',
    });
  }
}
