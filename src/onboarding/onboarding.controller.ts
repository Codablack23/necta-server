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
  AddLicenseDto
} from './dto/onboarding.dto';
import { OnboardingRequest } from './onboarding.type';
import { AccountTypeGuard } from 'src/guards/onboarding/account-type.guard';
import { OnboardingCompletedGuard } from 'src/guards/onboarding/completed.guard';
import { AccountSelectedGuard, AddClientPreferenceGuard, PinGuard, ProfileGuard, ProfilePictureGuard, SecurityQuestionGuard, SelectEngineeringTypeGuard, SelectSkillsGuard } from 'src/guards/onboarding/steps.guard';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('onboarding')
@UseGuards(JwtAuthGuard)
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) { }
  @Get()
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

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,PinGuard)
  @Post("pin")
  addPin(@Body() addPin: AddPinDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addPin(req.user.id,addPin)
  }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,SecurityQuestionGuard)
  @Post("security-question")
  addSecurityQuestion(@Body() addSecurityQuestionDto: AddSecurityDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addSecurityQuestion(req.user,addSecurityQuestionDto)
  }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,ProfilePictureGuard)
  @Post("profile-picture")
  profilePicture(@Body() addProfilePicture: AddProfilePictureDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addProfilePicture(req.user,addProfilePicture)

  }

  @UseGuards(OnboardingCompletedGuard)
  @Post("kyc",)
  async addKYC(@Body() completeKycDto: CompleteKycDto, @Request() req: OnboardingRequest) {
    const res = await this.onboardingService.addKYC(req.user,completeKycDto)
    return res;

  }
  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,AddClientPreferenceGuard)
  @Post("preference")
  addClientPreference(@Body() addClientPreferenceDto:AddClientPreferenceDto , @Request() req: OnboardingRequest) {
    return this.onboardingService.addPreference(req.user,addClientPreferenceDto)

  }
  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard)
  @Post("license")
  aaddContractorLicense(@Body() addLicenseDto:AddLicenseDto , @Request() req: OnboardingRequest) {
    return this.onboardingService.addEngineeringLicense(req.user.id,addLicenseDto)

  }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,SelectEngineeringTypeGuard)
  @Post("engineering-type")
  updateEngineeringType(@Body() addEngineeringTypeDto: AddEngineeringTypeDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addEngineeringType(req.user,addEngineeringTypeDto)
  }

  @UseGuards(OnboardingCompletedGuard,AccountSelectedGuard,SelectSkillsGuard)
  @Post("skills")
  updateSkills(@Body() addSkillsDto: AddSkillsDto, @Request() req: OnboardingRequest) {
    return this.onboardingService.addSkills(req.user,addSkillsDto)
  }

}
