/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  UpdateUserDto,
  UpdatePasswordDto,
  UpdatePinDto,
  VerifyPinDto,
  UpdateUserLocationDto,
  UpdateProfilePictureDto,
} from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { In, Repository } from 'typeorm';
import { AccountType, AuthUser, KycStatus } from 'src/types';
import { ResponseProvider } from 'src/providers/response.provider';
import { KycEntity } from 'src/entities/kyc.entity';
import { Sanitizer } from 'src/providers/utils.provider';
import {
  AddClientPreferenceDto,
  AddSecurityDto,
  CompleteKycDto,
  SwitchStatusQuery,
} from 'src/onboarding/dto/onboarding.dto';
import { ClientEntity } from 'src/entities/client.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import * as bcrypt from 'bcrypt';
import { UserLocationEntity } from 'src/entities/location.entity';
import { AuthService } from 'src/auth/auth.services.ts';

interface RepoMap {
  [key: string]: Repository<WorkerEntity | ClientEntity | ContractorEntity>;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(KycEntity)
    private kycRepository: Repository<KycEntity>,
    @InjectRepository(ClientEntity)
    private clientRepository: Repository<ClientEntity>,
    @InjectRepository(WorkerEntity)
    private workerRepository: Repository<WorkerEntity>,
    @InjectRepository(ContractorEntity)
    private contractorRepository: Repository<ContractorEntity>,
    @InjectRepository(UserLocationEntity)
    private userLocationRepo: Repository<UserLocationEntity>,
    private authService: AuthService,
  ) {}

  async getProfile(user: AuthUser) {
    const userProfile = await this.userRepository.findOne({
      where: {
        id: user.id,
      },
      relations: {
        client_profile: true,
        contractor_profile: true,
        worker_profile: true,
        kyc: true,
      },
    });

    const profileData = {
      ...userProfile,
      is_verified: !!userProfile.kyc,
      profile: userProfile.contractor_profile ?? userProfile.worker_profile,
    };

    const profile = Sanitizer.sanitizeObject(profileData, [
      'password',
      'security_question',
      'security_question_answer',
      'contractor_profile',
      'worker_profile',
      'kyc',
    ]);

    return ResponseProvider.getSuccessResponse({
      data: { user: profile },
      message: 'Profile Retrieved successfully',
    });
  }

  async addClientProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: {
        client_profile: true,
        worker_profile: true,
        contractor_profile: true,
        kyc: true,
      },
    });

    if (user.account_type == AccountType.CLIENT || user.client_profile) {
      throw new ForbiddenException(
        ResponseProvider.getSuccessResponse({
          message: 'You already have a client profile',
        }),
      );
    }

    if (user.contractor_profile) {
      const profile = await this.clientRepository.save(
        this.clientRepository.create({
          firstname: user.contractor_profile.firstname,
          lastname: user.contractor_profile.lastname,
          profile_picture: user.client_profile.profile_picture,
          phone_number: user.contractor_profile.phone_number,
          country: user.contractor_profile.country,
          user,
        }),
      );

      return ResponseProvider.getSuccessResponse({
        data: { profile },
        message: 'Client profile added successfully',
      });
    }

    const profile = await this.clientRepository.save(
      this.clientRepository.create({
        firstname: user.worker_profile.firstname,
        lastname: user.worker_profile.lastname,
        profile_picture: user.worker_profile.profile_picture,
        phone_number: user.worker_profile.phone_number,
        country: user.worker_profile.country,
        user,
      }),
    );

    return ResponseProvider.getSuccessResponse({
      data: { profile },
      message: 'Client profile added successfully',
    });
  }

  async getSwitchStatus(userId: string, query: SwitchStatusQuery) {
    const userProfile = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: {
        client_profile: true,
        contractor_profile: true,
        worker_profile: true,
        kyc: true,
      },
    });

    if (!userProfile) {
      throw new UnauthorizedException(
        ResponseProvider.generateFailedResponse('Sorry you are not logged in'),
      );
    }

    const defaultAccount = [AccountType.CLIENT];

    const allowedSwitchAccount = {
      [AccountType.CLIENT]: defaultAccount,
      [AccountType.CONTRACTOR]: [AccountType.CONTRACTOR, ...defaultAccount],
      [AccountType.WORKER]: [AccountType.WORKER, ...defaultAccount],
      [AccountType.PENDING]: defaultAccount,
      [AccountType.ADMIN]: [AccountType.ADMIN],
    };

    return ResponseProvider.getSuccessResponse({
      data: {
        current_account_type:userProfile.account_type,
        allowed_switch_accounts: allowedSwitchAccount[query.account_type],
      },
      message: 'Profile Retrieved successfully',
    });
  }

  async getKYCStatus(userId: string) {
    const userKYC = await this.kycRepository.findOne({
      where: {
        user: {
          id: userId,
        },
      },
    });

    // Case: No KYC submitted yet → fake record with only status
    if (!userKYC) {
      return ResponseProvider.getSuccessResponse({
        data: {
          kyc: {
            status: KycStatus.UNVERIFIED,
          },
        },
        message: 'KYC status retrieved successfully',
      });
    }

    // Case: KYC exists → return actual record, with sensitive fields removed
    const sanitized = Sanitizer.sanitizeObject(userKYC, ['id_selfie']);

    return ResponseProvider.getSuccessResponse({
      data: {
        kyc: sanitized,
      },
      message: 'KYC status retrieved successfully',
    });
  }

  async updateKyc(userId: string, completeKycDto: CompleteKycDto) {
    const userKyc = await this.kycRepository.findOne({
      where: {
        user: {
          id: userId,
        },
      },
    });

    if (userKyc) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message:
            'You have already submitted your kyc verification please contact support for changes',
        }),
      );
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });

    const kycInstance = this.kycRepository.create({
      user,
      id_number: completeKycDto.id_number,
      id_type: completeKycDto.id_type,
      id_selfie: completeKycDto.id_photo,
      is_verified: true,
    });

    const kyc = await this.kycRepository.save(kycInstance);

    return ResponseProvider.getSuccessResponse({
      data: { kyc },
      message: 'KYC Updated successfully',
    });
  }
  async updateSecurityQuestion(
    userId: string,
    addSecurityQuestionDto: AddSecurityDto,
  ) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    const security_question_answer = await bcrypt.hash(
      addSecurityQuestionDto.security_question_answer,
      10,
    );

    user.security_question = addSecurityQuestionDto.security_question;
    user.security_question_answer = security_question_answer;

    await this.userRepository.save(user);

    return ResponseProvider.getSuccessResponse({
      data: {
        ...addSecurityQuestionDto,
      },
      message: 'Security Question updated successfully',
    });
  }
  async update(user: AuthUser, updateUserDto: UpdateUserDto) {
    const repo = this.getRepoMap(user);

    const profile = await repo.findOne({
      where: {
        user: { id: user.id },
      },
    });

    if (!profile) {
      throw new UnauthorizedException('User not authorized');
    }

    // Only update fields that are defined (non-null/undefined)
    for (const [key, value] of Object.entries(updateUserDto)) {
      if (value !== undefined && value !== null) {
        profile[key] = value;
      }
    }

    await repo.save(profile);

    return ResponseProvider.getSuccessResponse({
      data: {
        profile: updateUserDto,
      },
      message: 'Profile updated successfully',
    });
  }
  async updateProfilePicture(
    user: AuthUser,
    updateProfilePicture: UpdateProfilePictureDto,
  ) {
    const repo = this.getRepoMap(user);

    const profile = await repo.findOne({
      where: {
        user: { id: user.id },
      },
    });

    if (!profile) {
      throw new UnauthorizedException('User not authorized');
    }

    // Only update fields that are defined (non-null/undefined)
    for (const [key, value] of Object.entries(updateProfilePicture)) {
      if (value !== undefined && value !== null) {
        profile[key] = value;
      }
    }

    await repo.save(profile);

    return ResponseProvider.getSuccessResponse({
      data: {
        ...updateProfilePicture,
      },
      message: 'Profile picture updated successfully',
    });
  }
  async getLocation(user: AuthUser) {
    const location = await this.userLocationRepo.findOne({
      where: {
        user: {
          id: user.id,
        },
      },
    });

    return ResponseProvider.getSuccessResponse({
      data: {
        location,
      },
      message: 'Location updated successfully',
    });
  }
  async updateLocation(user: AuthUser, locationDto: UpdateUserLocationDto) {
    const location = await this.userLocationRepo.findOne({
      where: {
        user: {
          id: user.id,
        },
      },
    });

    if (location) {
      Object.assign(location, locationDto);
      await this.userLocationRepo.save(location);
      return ResponseProvider.getSuccessResponse({
        data: {
          location: locationDto,
        },
        message: 'Profile updated successfully',
      });
    }

    const newLocation = this.userLocationRepo.create(locationDto);
    await this.userLocationRepo.save(newLocation);

    return ResponseProvider.getSuccessResponse({
      data: {
        location: locationDto,
      },
      message: 'Location updated successfully',
    });
  }

  async saveSeller(userId: string, sellerId: string) {
    const seller = await this.userRepository.findOne({
      where: {
        id: sellerId,
        account_type: In([AccountType.CONTRACTOR, AccountType.WORKER]),
      },
    });

    if (!seller) {
      throw new NotFoundException(
        ResponseProvider.getSuccessResponse({
          message: 'Worker or Contractor account not found',
        }),
      );
    }

    return {};
  }

  async changePassword(userId: string, updatePasswordDto: UpdatePasswordDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user) throw new UnauthorizedException('Sorry you are not logged in ');

    const password = await bcrypt.hash(updatePasswordDto.password, 10);
    user.password = password;
    this.userRepository.save(user);

    return ResponseProvider.getSuccessResponse({
      message: 'Password Changed successfully',
    });
  }
  async changePin(userId: string, updatePinDto: UpdatePinDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user) throw new UnauthorizedException('Sorry you are not logged in ');

    const isNewPinSame = await bcrypt.compare(updatePinDto.pin, user.pin);
    if (isNewPinSame)
      throw new BadRequestException(
        'New PIN must be different from current PIN',
      );

    const pin = await bcrypt.hash(updatePinDto.pin, 10);
    user.pin = pin;
    await this.userRepository.save(user);

    return ResponseProvider.getSuccessResponse({
      message: 'Pin Changed successfully',
    });
  }
  async updatePreferences(
    userId: string,
    preferenceDto: AddClientPreferenceDto,
  ) {
    const client = await this.clientRepository.findOne({
      where: {
        user: {
          id: userId,
        },
      },
    });

    if (!client) {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'You do not have a client profile',
        }),
      );
    }

    client.contractor_preference = preferenceDto.contractor_preference;
    client.worker_preference = preferenceDto.worker_preference;

    await this.clientRepository.save(client);

    return ResponseProvider.getSuccessResponse({
      message: 'Preferences Updated successfully',
    });
  }
  async verifyPin(userId: string, verifyPinDto: VerifyPinDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user) throw new UnauthorizedException('Sorry you are not logged in ');

    const isPinValid = await bcrypt.compare(verifyPinDto.pin, user.pin);
    if (!isPinValid) throw new UnauthorizedException('Invalid Pin');

    if (verifyPinDto.action) {
      const sensitive_action_token =
        await this.authService.generateSensitiveToken(
          verifyPinDto.action,
          user,
        );
      return ResponseProvider.getSuccessResponse({
        message: 'Pin Verified successfully',
        data: {
          sensitive_action_token,
        },
      });
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Pin Verified Successfully',
    });
  }

  private getRepoMap(user: AuthUser) {
    const repoMap: RepoMap = {
      [AccountType.CLIENT]: this.clientRepository,
      [AccountType.WORKER]: this.workerRepository,
      [AccountType.CONTRACTOR]: this.contractorRepository,
    };

    const repo = repoMap[user.account_type];
    return repo;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
