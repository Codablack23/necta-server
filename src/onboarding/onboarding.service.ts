/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserEntity } from 'src/entities/user.entity';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import {
  AddPinDto,
  AddProfileDto,
  AddProfilePictureDto,
  SelectAccountTypeDto,
  AddSkillsDto,
  AddSecurityDto,
  CompleteKycDto,
  AddEngineeringTypeDto,
  AddClientPreferenceDto,
  AddLicenseDto,
  SelectProviderTypeDto,
} from './dto/onboarding.dto';
import { AccountType, AuthUser } from 'src/types';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContractorEntity } from 'src/entities/contractor.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import * as bcrypt from 'bcrypt';
import { KycEntity } from 'src/entities/kyc.entity';
import {
  ServiceProviderEntity,
  ServiceProviderType,
} from 'src/entities/service_providers.entity';
import { ServiceProviderSkillEntity } from 'src/entities/service_provider_skill.entity';

@Injectable()
export class OnboardingService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,

    @InjectRepository(ServiceProviderEntity)
    private serviceProviderRepo: Repository<ServiceProviderEntity>,

    @InjectRepository(ContractorEntity)
    private contractorRepository: Repository<ContractorEntity>,

    @InjectRepository(KycEntity)
    private kycRepository: Repository<KycEntity>,

    @InjectRepository(ServiceProviderSkillEntity)
    private providerSkillRepo: Repository<ServiceProviderSkillEntity>,

    private onboardingProvider: OnboardingProvider,
  ) {}

  getOnboardingStatus(user: Omit<UserEntity, 'password'>) {
    return this.onboardingProvider.getOnboardingStatus(user);
  }

  async addPin(userId: string, addPin: AddPinDto) {
    const pin = await bcrypt.hash(addPin.pin, 10);
    await this.userRepository.update({ id: userId }, { pin });
    return ResponseProvider.getSuccessResponse({
      data: { pin: addPin.pin },
      message: 'Pin added successfully',
    });
  }

  async selectAccountType(userId: string, dto: SelectAccountTypeDto) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.generateFailedResponse('Sorry you are not logged in'),
      );
    }

    user.account_type = dto.account_type;

    await this.userRepository.save(user);

    if (dto.account_type === AccountType.SERVICE_PROVIDER) {
      const serviceProvider = this.serviceProviderRepo.create({
        type: dto.service_provider_type,
        user,
      });

      await this.serviceProviderRepo.save(serviceProvider);
    }

    return ResponseProvider.getSuccessResponse({
      data: { ...dto },
      message: 'Account Type added successfully',
    });
  }
  async selectServiceProviderType(userId: string, dto: SelectProviderTypeDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: {
        service_provider: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.generateFailedResponse('Sorry you are not logged in'),
      );
    }

    if (user.service_provider) {
      throw new BadRequestException(
        ResponseProvider.generateFailedResponse(
          'You have already created a service provider account',
        ),
      );
    }

    await this.serviceProviderRepo.save(
      this.serviceProviderRepo.create({
        type: dto.type,
        user,
      }),
    );

    return ResponseProvider.getSuccessResponse({
      data: {
        ...dto,
      },
      message: 'Account Type added successfully',
    });
  }

  async addEngineeringLicense(userId: string, addLicenseDto: AddLicenseDto) {
    const userProfile = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });
    const contractor_profile = await this.contractorRepository.findOne({
      where: {
        id: userId,
      },
      relations: {},
    });

    if (!userProfile) throw new UnauthorizedException('Invalid User Account');

    if (!contractor_profile)
      throw new BadRequestException('Invalid user account');
    contractor_profile.license = addLicenseDto.license_files;

    await this.contractorRepository.save(contractor_profile);
    await this.userRepository.save(userProfile);

    return ResponseProvider.getSuccessResponse({
      data: { addLicenseDto },
      message: 'License added successfully',
    });
  }
  async addProfile(profileDto: AddProfileDto, user: AuthUser) {
    const data = await this.updateProfile(user, profileDto);
    return ResponseProvider.getSuccessResponse({
      data,
      message: 'Profile Added successfully',
    });
  }
  async addProfilePicture(
    user: AuthUser,
    profilePictureDto: AddProfilePictureDto,
  ) {
    const data = await this.updateProfilePicture(user, profilePictureDto);
    return ResponseProvider.getSuccessResponse({
      data,
      message: 'Profile picture updated successfully',
    });
  }
  async addSecurityQuestion(user: AuthUser, addSecurityDto: AddSecurityDto) {
    const security_question_answer = await bcrypt.hash(
      addSecurityDto.security_question_answer,
      10,
    );
    await this.userRepository.update(
      { id: user.id },
      {
        security_question: addSecurityDto.security_question,
        security_question_answer,
      },
    );

    return ResponseProvider.getSuccessResponse({
      data: {
        security_question_details: addSecurityDto,
      },
      message: 'Security question updated successfully',
    });
  }

  async addKYC(user: AuthUser, completeKycDto: CompleteKycDto) {
    const kycInstance = this.kycRepository.create({
      user: {
        id: user.id,
      },
      id_number: completeKycDto.id_number,
      id_type: completeKycDto.id_type,
      id_selfie: completeKycDto.id_photo,
      is_verified: true,
    });

    const kyc = await this.kycRepository.save(kycInstance);
    await this.userRepository.update({ id: user.id }, { kyc: kycInstance });

    return ResponseProvider.getSuccessResponse({
      data: { kyc },
      message: 'KYC Updated successfully',
    });
  }
  async addSkills(user: AuthUser, addSkillsDto: AddSkillsDto) {
    const serviceProvider = await this.serviceProviderRepo.findOne({
      where: {
        user: {
          id: user.id,
        },
      },
    });

    if (!serviceProvider) {
      throw new ForbiddenException(
        ResponseProvider.generateFailedResponse(
          'Service provider account not found',
        ),
      );
    }

    const skills = addSkillsDto.skills;

    if (serviceProvider.type != ServiceProviderType.WORKER) {
      throw new ForbiddenException(
        ResponseProvider.generateFailedResponse(
          'Sorry skills can only be added by skill workers',
        ),
      );
    }

    await this.providerSkillRepo.save(
      skills.map((item) =>
        this.providerSkillRepo.create({
          name: item,
          service_provider: serviceProvider,
        }),
      ),
    );

    return ResponseProvider.getSuccessResponse({
      message: 'Skills Updated successfully',
    });
  }

  async addExpertise(user: AuthUser, dto: AddEngineeringTypeDto) {
    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.generateFailedResponse('Sorry you are not logged in'),
      );
    }
    const { expertise } = dto;

    const serviceProvider = await this.serviceProviderRepo.findOne({
      where: {
        user: {
          id: user.id,
        },
      },
    });

    if (!serviceProvider) {
      throw new ForbiddenException(
        ResponseProvider.generateFailedResponse(
          "Sorry you don't have a service provider account",
        ),
      );
    }

    serviceProvider.expertise = expertise;

    await this.serviceProviderRepo.save(serviceProvider);

    return ResponseProvider.getSuccessResponse({
      data: { expertise },
      message: 'Expertise added successfully',
    });
  }
  async addPreference(
    user: AuthUser,
    addClientPreferenceDto: AddClientPreferenceDto,
  ) {
    const { worker_preference, contractor_preference } = addClientPreferenceDto;

    user.worker_preference = worker_preference;
    user.contractor_preference = contractor_preference;

    await this.userRepository.save(user);

    return ResponseProvider.getSuccessResponse({
      message: 'Client preferences updated successfully',
    });
  }

  private async updateProfile(user: AuthUser, profileDto: AddProfileDto) {
    const repo = this.userRepository;
    let profileInstance = await repo.findOne({
      where: {
        id: user.id,
      },
    });

    if (profileInstance) {
      profileInstance.country = profileDto.country;
      profileInstance.firstname = profileDto.firstname;
      profileInstance.lastname = profileDto.lastname;
      profileInstance.phone_number = profileDto.phone_number;
    } else {
      profileInstance = repo.create({
        ...profileDto,
      });
    }

    const profile = await repo.save(profileInstance);
    return {
      [user.user_type.toLowerCase()]: profile,
    };
  }

  private async updateProfilePicture(
    user: AuthUser,
    profilePictureDto: AddProfilePictureDto,
  ) {
    const { profile_picture } = profilePictureDto;
    const repo = this.userRepository;
    const profile = await repo.findOne({
      where: { id: user.id },
      relations: {},
    });

    profile.avatar = profile_picture;

    await repo.save(profile);

    return { profile_picture };
  }
}
