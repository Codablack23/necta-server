/* eslint-disable prettier/prettier */
import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import {
  AddProfileDto,
  AddPinDto,
  AddSecurityDto,
  CompleteKycDto,
  AddEngineeringTypeDto,
  AddSkillsDto,
  AddProfilePictureDto,
  SelectAccountTypeDto,
  AddClientPreferenceDto,
  AddLicenseDto,
  SelectProviderTypeDto
} from './dto/onboarding.dto';
import { OnboardingRequest } from './onboarding.type';
import { AccountTypeGuard } from 'src/guards/onboarding/account-type.guard';
import { OnboardingCompletedGuard } from 'src/guards/onboarding/completed.guard';
import { AccountSelectedGuard, AddClientPreferenceGuard, ProfileGuard, ProfilePictureGuard, SelectEngineeringTypeGuard, SelectSkillsGuard } from 'src/guards/onboarding/steps.guard';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('onboarding')
@UseGuards(JwtAuthGuard)
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) { }
  @Get()
  getOnboarding(@Request() request: Request & { user: Omit<UserEntity, "password"> }) {

    const user = request.user

    const onboarding = this.onboardingService.getOnboardingStatus(user);
    return ResponseProvider.getSuccessResponse({
      data: {
        user: {
          ...request.user,
          onboarding
        }
      }
    });

  }
  @Get("status")
  getOnboardingStatus(@Request() request: Request & { user: Omit<UserEntity, "password"> }) {

    const user = request.user

    const onboarding = this.onboardingService.getOnboardingStatus(user);
    return ResponseProvider.getSuccessResponse({
      data: {
        user: {
          ...request.user,
          onboarding
        }
      }
    });

  }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,ProfileGuard)
  @Post("profile")
  updateProfileInformation(@Body() addProfile: AddProfileDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addProfile(addProfile,req.user)
  }

  @UseGuards(OnboardingCompletedGuard,AccountTypeGuard)
  @Post("account-type")
  selectAccountType(@Body() selectAccountTypeDto: SelectAccountTypeDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.selectAccountType(req.user.id,selectAccountTypeDto)
  }
  

  @UseGuards(OnboardingCompletedGuard)
  @Post("service-provider-type")
  selectServiceProvider(@Body() dto: SelectProviderTypeDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.selectServiceProviderType(req.user.id,dto)
 }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard)
  @Post("pin")
  addPin(@Body() addPin: AddPinDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addPin(req.user.id,addPin)
  }

  @UseGuards()
  @Post("security-question")
  addSecurityQuestion(@Body() addSecurityQuestionDto: AddSecurityDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addSecurityQuestion(req.user,addSecurityQuestionDto)
  }

  @UseGuards(AccountSelectedGuard,ProfilePictureGuard)
  @Post("profile-picture")
  profilePicture(@Body() addProfilePicture: AddProfilePictureDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addProfilePicture(req.user,addProfilePicture)

  }

  @UseGuards()
  @Post("kyc",)
  async addKYC(@Body() completeKycDto: CompleteKycDto, @Request() req: OnboardingRequest) {
    const res = await this.onboardingService.addKYC(req.user,completeKycDto)
    return res;

  }
  @UseGuards(AccountSelectedGuard,AddClientPreferenceGuard)
  @Post("preference")
  addClientPreference(@Body() addClientPreferenceDto:AddClientPreferenceDto , @Request() req: OnboardingRequest) {
    return this.onboardingService.addPreference(req.user,addClientPreferenceDto)

  }
  @UseGuards(AccountSelectedGuard)
  @Post("license")
  aaddContractorLicense(@Body() addLicenseDto:AddLicenseDto , @Request() req: OnboardingRequest) {
    return this.onboardingService.addEngineeringLicense(req.user.id,addLicenseDto)

  }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,SelectEngineeringTypeGuard)
  @Post("expertise")
  updateEngineeringType(@Body() addEngineeringTypeDto: AddEngineeringTypeDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addExpertise(req.user,addEngineeringTypeDto)
  }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,SelectSkillsGuard)
  @Post("skills")
  updateSkills(@Body() addSkillsDto: AddSkillsDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addSkills(req.user,addSkillsDto)
  }

}
