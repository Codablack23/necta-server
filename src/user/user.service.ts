/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UpdateUserDto, UpdatePasswordDto, UpdatePinDto, VerifyPinDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { AccountType, AuthUser, KycStatus } from 'src/types';
import { ResponseProvider } from 'src/providers/response.provider';
import { KycEntity } from 'src/entities/kyc.entity';
import { Sanitizer } from 'src/providers/utils.provider';
import { CompleteKycDto } from 'src/onboarding/dto/onboarding.dto';
import { ClientEntity } from 'src/entities/client.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import * as bcrypt from 'bcrypt';



interface RepoMap {
  [key: string]: Repository<WorkerEntity | ClientEntity | ContractorEntity>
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
  ) { }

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
    })


    const profileData = {
      ...userProfile,
      is_verified: !!userProfile.kyc,
      profile: userProfile.contractor_profile ?? userProfile.worker_profile
    }

    const profile = Sanitizer.sanitizeObject(profileData, [
      "password", "security_question", "security_question_answer", "contractor_profile", "worker_profile", "kyc"
    ])

    return ResponseProvider.getSuccessResponse({
      data: { user: profile },
      message: "Profile Retrieved successfully"
    })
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
        message: "KYC status retrieved successfully",
      });
    }

    // Case: KYC exists → return actual record, with sensitive fields removed
    const sanitized = Sanitizer.sanitizeObject(userKYC, ['id_selfie']);

    return ResponseProvider.getSuccessResponse({
      data: {
        kyc: sanitized,
      },
      message: "KYC status retrieved successfully",
    });
  }


  updateKyc(userId: string, completeKycDto: CompleteKycDto) {
    return { userId, completeKycDto }
  }
  async update(user: AuthUser, updateUserDto: UpdateUserDto) {
    const repo = this.getRepoMap(user);

    const profile = await repo.findOne({
      where: {
        user: { id: user.id }
      }
    });

    if (!profile) {
      throw new UnauthorizedException("User not authorized");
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
      message: "Profile updated successfully"
    });
  }

  async changePassword(userId: string, updatePasswordDto: UpdatePasswordDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId
      }
    })

    if (!user) throw new UnauthorizedException("Sorry you are not logged in ");

    const isPasswordValid = await bcrypt.compare(updatePasswordDto.current_password, user.password)

    if (!isPasswordValid) throw new UnauthorizedException("Current password is incorrect.")

    const password = await bcrypt.hash(updatePasswordDto.password, 10)
    user.password = password;
    this.userRepository.save(user);

    return ResponseProvider.getSuccessResponse({
      message: "Password Changed successfully"
    });

  }
  async changePin(userId: string, updatePinDto: UpdatePinDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId
      }
    })

    if (!user) throw new UnauthorizedException("Sorry you are not logged in ");

    const isPinValid = await bcrypt.compare(updatePinDto.current_pin, user.pin);
    if (!isPinValid) throw new UnauthorizedException("Invalid current PIN");

    const isNewPinSame = await bcrypt.compare(updatePinDto.pin, user.pin);
    if (isNewPinSame) throw new BadRequestException("New PIN must be different from current PIN");

    const pin = await bcrypt.hash(updatePinDto.pin, 10)
    user.pin = pin;
    await this.userRepository.save(user);

    return ResponseProvider.getSuccessResponse({
      message: "Pin Changed successfully"
    });

  }
  async verifyPin(userId: string, verifyPinDto: VerifyPinDto) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId
      }
    })

    if (!user) throw new UnauthorizedException("Sorry you are not logged in ");

    const isPinValid = await bcrypt.compare(verifyPinDto.pin, user.pin);
    if (!isPinValid) throw new UnauthorizedException("Invalid Pin");


    return ResponseProvider.getSuccessResponse({
      message: "Pin Verified Successfully"
    });

  }

  private getRepoMap(user: AuthUser) {
    const repoMap: RepoMap = {
      [AccountType.CLIENT]: this.clientRepository,
      [AccountType.WORKER]: this.workerRepository,
      [AccountType.CONTRACTOR]: this.contractorRepository
    }

    const repo = repoMap[user.account_type]
    return repo
  }



  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
