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
import { Repository } from 'typeorm';
import { AccountType, AuthUser, KycStatus } from 'src/types';
import { ResponseProvider } from 'src/providers/response.provider';
import { KycEntity } from 'src/entities/kyc.entity';
import { Sanitizer } from 'src/providers/utils.provider';
import {
  AddBvnDto,
  AddClientPreferenceDto,
  AddSecurityDto,
  CompleteKycDto,
  SwitchStatusQuery,
} from 'src/onboarding/dto/onboarding.dto';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import * as bcrypt from 'bcrypt';
import { UserLocationEntity } from 'src/entities/location.entity';
import { AuthService } from 'src/auth/auth.services.ts';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(KycEntity)
    private kycRepository: Repository<KycEntity>,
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
        kyc: true,
      },
    });

    const profileData = {
      ...userProfile,
      is_verified: !!userProfile.kyc,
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

  async getProfileStatus(user: AuthUser) {
  const userProfile = await this.userRepository.findOne({
    where: {
      id: user.id,
    },
    relations: {
      kyc: true,
    },
  });

  if (!userProfile) {
    throw new NotFoundException('User not found');
  }

  const status = {
    basic_information: Boolean(
      userProfile.firstname &&
        userProfile.lastname &&
        userProfile.country &&
        userProfile.phone_number,
    ),

    // Prefer checking VERIFIED if applicable
    // kyc: userProfile.kyc?.status === KycStatus.VERIFIED,
    kyc: Boolean(userProfile.kyc),

    avatar: Boolean(userProfile.avatar),

    location: Boolean(userProfile.location),
  };

  const totalSteps = Object.keys(status).length;
  const completedSteps = Object.values(status).filter(Boolean).length;

  const profileCompletionStatus = Math.round(
    (completedSteps / totalSteps) * 100,
  );

  return ResponseProvider.getSuccessResponse({
    data: {
      total_completion_status: profileCompletionStatus,
      completed_steps: completedSteps,
      total_steps: totalSteps,
      status,
    },
    message: 'Profile retrieved successfully',
  });
}

  async addClientProfile(userId: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: {
        kyc: true,
      },
    });

    console.log(user);

    // if (user.account_type == AccountType.CLIENT) {
    //   throw new ForbiddenException(
    //     ResponseProvider.getSuccessResponse({
    //       message: 'You already have a client profile',
    //     }),
    //   );
    // }

    return ResponseProvider.getSuccessResponse({
      data: {},
      message: 'Client profile added successfully',
    });
  }

  async getSwitchStatus(userId: string, query: SwitchStatusQuery) {
    const userProfile = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: {
        service_provider: {
          skills: true,
          licenses: true,
        },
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
    };

    return ResponseProvider.getSuccessResponse({
      data: {
        current_account_type: userProfile.user_type,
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
  
  async addBvn(userId: string, dto: AddBvnDto) {
 


    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message:
            'Sorry you are not logged in',
        }),
      );
    }

    user.bvn = dto.bvn

    await this.userRepository.save(user)

    return ResponseProvider.getSuccessResponse({
      message: 'BVN added successfully',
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
    const repo = this.userRepository;

    const profile = await repo.findOne({
      where: {
        id: user.id,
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
    const repo = this.userRepository;

    const profile = await repo.findOne({
      where: {
        id: user.id,
      },
    });

    if (!profile) {
      throw new UnauthorizedException('User not authorized');
    }

    profile.avatar = updateProfilePicture.profile_picture;

    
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
        // user_type: In([AccountType.CONTRACTOR, AccountType.WORKER]),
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
  async verifyPassword(userId: string, updatePasswordDto: UpdatePasswordDto) {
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
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'You do not have a client profile',
        }),
      );
    }

    user.contractor_preference = preferenceDto.contractor_preference;
    user.worker_preference = preferenceDto.worker_preference;

    await this.userRepository.save(user);

    return ResponseProvider.getSuccessResponse({
      message: 'Preferences Updated successfully',
    });
  }
  async getPreferences(userId: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new UnauthorizedException(
        ResponseProvider.getFailedResponse({
          message: 'You do not have a client profile',
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Preferences Updated successfully',
      data: {
        contractor_preference: user.contractor_preference,
        worker_preference: user.worker_preference,
      },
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

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
