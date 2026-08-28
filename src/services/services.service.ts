/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, FindOptionsWhere, In, Not, Repository } from 'typeorm';

import { UserEntity } from 'src/entities/user.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import { WorkerJobsEntity } from 'src/entities/works.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { AccountType, JobOfferStatus, ServiceListQuery } from 'src/types';
import { WorkerSeeder } from '../seeders/seeders.services';

import {
  AddLicenseDto,
  AddPastJobDto,
  AddServiceBannerDto,
  AddServiceDescriptionDto,
} from './dto/dto.service';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { WorkerReviews } from 'src/entities/reviews.entity';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { AddServiceAccount } from 'src/onboarding/dto/onboarding.dto';
import {
  ServiceProviderEntity,
  ServiceProviderType,
} from 'src/entities/service_providers.entity';
import { ServiceProviderSkillEntity } from 'src/entities/service_provider_skill.entity';
import { ProfessionalLicenseEntity } from 'src/entities/license.entity';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,

    @InjectRepository(ServiceProviderSkillEntity)
    private serviceProviderSkillRepo: Repository<ServiceProviderSkillEntity>,

    @InjectRepository(WorkerEntity)
    private workerRepo: Repository<WorkerEntity>,

    @InjectRepository(ContractorEntity)
    private contractorRepo: Repository<ContractorEntity>,

    @InjectRepository(WorkerJobsEntity)
    private jobRepo: Repository<WorkerJobsEntity>,

    @InjectRepository(JobOffersEntity)
    private jobOfferRepo: Repository<JobOffersEntity>,
    
    @InjectRepository(ProfessionalLicenseEntity)
    private licenseRepo: Repository<ProfessionalLicenseEntity>,

    @InjectRepository(ServiceProviderEntity)
    private serviceProviderRepo: Repository<ServiceProviderEntity>,

    @InjectRepository(ConversationEntity)
    private conversationRepo: Repository<ConversationEntity>,

    @InjectRepository(WorkerReviews)
    private workerReviewRepo: Repository<WorkerReviews>,

    private readonly workerSeeder: WorkerSeeder,

    @InjectDataSource()
    private dataSource: DataSource,
  ) {}

  /**
   * Retrieves all worker and contractor services with their profiles and reviews.
   */
  async getAllServices(userId:string,query: ServiceListQuery) {
    // Use a fallback for search_query to avoid issues with undefined
    // const search = query.search_query ? query.search_query.toLowerCase() : '';
    const whereQuery: FindOptionsWhere<ServiceProviderEntity>[] = [];

    const base = {
      // account_type: In([AccountType.CONTRACTOR, AccountType.WORKER]),
    };

    // --- General search ---
    if (query.search_query) {
      whereQuery.push({ ...base });
    }

    const serviceProviders = await this.serviceProviderRepo.find({

      where: {
        user: {
          id:Not(userId)
        }
      },

      relations: {
        user: {
          kyc: true,
        },
        skills: true,
        licenses: true,
      },
    });

    const services = serviceProviders.map((serviceProvider) => {
      const jobOffers = [];
      const totalJobs = jobOffers.length;

      // 1. Calculate completed jobs
      const totalCompletedJob = jobOffers.filter(
        (item) => item.status === JobOfferStatus.COMPLETED,
      ).length;

      // 2. Safe Percentage Calculation (Prevents NaN)
      const percentageCompletion =
        totalJobs > 0 ? Math.round((totalCompletedJob / totalJobs) * 100) : 0;

      return {
        ...serviceProvider,
        is_verified: !!serviceProvider.user?.kyc?.status,
        job_percentage_completion: percentageCompletion,
      };
    });

    // 3. Sort by percentage descending
    services.sort(
      (a, b) => b.job_percentage_completion - a.job_percentage_completion,
    );

    return ResponseProvider.getSuccessResponse({
      data: { service_providers: services },
      message: 'Services retrieved successfully',
    });
  }

  /**
   * Retrieves detailed info for a specific service by user ID.
   * @param id User ID
   */
  async getServiceDetails(id: string, userId: string) {
    const serviceProvider = await this.serviceProviderRepo.findOne({
      where: {
        id,
        user: {
          id:Not(userId)
        }
      },
      relations: {
        user: {
          kyc: true,
        },
        skills: true,
      },
    });

    if (!serviceProvider) {
      throw new NotFoundException(
        'Service provider not found or has been deleted',
      );
    }

    const conversation = await this.conversationRepo.findOne({
      where: {
        participants: {
          user: {
            id: In([userId, serviceProvider.user.id]),
          },
        },
      },
    });

    const total_reviews = await this.workerReviewRepo.count({
      where: {
        receiver: {
          id: serviceProvider.user.id,
        },
      },
    });

    const conversationData = conversation
      ? {
          ...conversation,
        }
      : null;

    const jobOffers = [];
    const totalJobs = jobOffers.length;

    // 1. Calculate completed jobs
    const totalCompletedJob = jobOffers.filter(
      (item) => item.status === JobOfferStatus.COMPLETED,
    ).length;

    // 2. Safe Percentage Calculation (Prevents NaN)
    const job_percentage_completion =
      totalJobs > 0 ? Math.round((totalCompletedJob / totalJobs) * 100) : 0;

    const provider = {
      ...serviceProvider,
      job_percentage_completion,
      is_verified: !!serviceProvider.user.kyc,
      conversation: conversationData,
      total_reviews,
    };

    return ResponseProvider.getSuccessResponse({
      data: { service_provider: provider },
      message: 'Service provider details retrieved successfully',
    });
  }
  async addServiceProfile(userId: string, dto: AddServiceAccount) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: {
        service_provider: {
          skills: true,
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.generateFailedResponse('Sorry you are not logged in'),
      );
    }

    if (user.service_provider) {
      throw new ForbiddenException(
        ResponseProvider.generateFailedResponse(
          'You already have a service provider account',
        ),
      );
    }

    if (
      dto.service_provider_type === ServiceProviderType.PROFESSIONAL &&
      !dto.expertise
    ) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          'Expertise is required when switching to an experienced professional',
        ),
      );
    }

    if (
      dto.service_provider_type === ServiceProviderType.WORKER &&
      !dto.skills?.length
    ) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          'Skills are required when switching to a skilled worker',
        ),
      );
    }

    const serviceProvider = await this.dataSource.transaction(
      async (manager) => {
        const serviceProviderRepo = manager.getRepository(
          ServiceProviderEntity,
        );

        const skillsRepo = manager.getRepository(ServiceProviderSkillEntity);

        const userRepo = manager.getRepository(UserEntity);

        user.account_type = AccountType.SERVICE_PROVIDER;

        const newUser = await userRepo.save(user);

        const serviceProvider = serviceProviderRepo.create({
          type: dto.service_provider_type,
          user: newUser,
          expertise:
            dto.service_provider_type === ServiceProviderType.PROFESSIONAL
              ? dto.expertise
              : undefined,
        });

        await serviceProviderRepo.save(serviceProvider);

        if (dto.service_provider_type === ServiceProviderType.WORKER) {
          const skills = dto.skills!.map((name) =>
            skillsRepo.create({
              name,
              service_provider: serviceProvider,
            }),
          );

          await skillsRepo.save(skills);
        }

        return serviceProvider;
      },
    );

    return ResponseProvider.getSuccessResponse({
      message: 'Service provider account created successfully',
      data: {
        service_provider: serviceProvider,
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
        sender: {},
      },
    });

    const reviews = reviewsRes.map((item) => {
      return {
        ...item,
        sender: {},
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
        where: { id: userId },
        relations: {},
      }),
      this.contractorRepo.findOne({
        where: { id: userId },
        relations: {},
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
   * Adds a service banner to the user's profile.
   */
  async addLicense(userId: string, dto: AddLicenseDto) {
    const serviceProvider = await this.serviceProviderRepo.findOne({
      where: {
        user: {
         id:userId
        }
      
      },
      relations: {
        licenses:true
      }
   })

    if (!serviceProvider) {
      throw new ForbiddenException(ResponseProvider.generateFailedResponse("Sorry you do not have a service provider account"))
    }

    if (serviceProvider.licenses.length) {
      throw new ForbiddenException(
        ResponseProvider.generateFailedResponse(
          'Sorry you have a already added your licenses, please edit on your profile',
        ),
      );
      
    }

    const licenses = await this.licenseRepo.save(
      dto.licenses.map((item) => this.licenseRepo.create({
        ...item,
        service_provider:serviceProvider,
      })),
    );


    return ResponseProvider.getSuccessResponse({
      message: "Licenses Added successfully",
      data: {
        licenses
      }
    })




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
