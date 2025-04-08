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
  SelectAccountTypeDto
} from './dto/onboarding.dto';
import { OnboardingRequest } from './onboarding.type';
import { AccountTypeGuard } from 'src/guards/onboarding/account-type.guard';
import { OnboardingCompletedGuard } from 'src/guards/onboarding/completed.guard';
import { PinGuard, ProfileGuard, ProfilePictureGuard, SecurityQuestionGuard, SelectEngineeringTypeGuard, SelectSkillsGuard } from 'src/guards/onboarding/steps.guard';

@Controller('onboarding')
@UseGuards(JwtAuthGuard)
@UseGuards(OnboardingCompletedGuard)
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) { }
  @Get()
  getOnboardingStatus(@Request() request: Request & { user: Omit<UserEntity, "password"> }) {

    const user = request.user

    console.log("user", user)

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

  @UseGuards(ProfileGuard)
  @Post("profile")
  updateProfileInformation(@Body() addProfile: AddProfileDto, @Request() req: OnboardingRequest) {

  }

  @UseGuards(AccountTypeGuard)
  @Post("account_type")
  selectAccountType(@Body() selectAccountTypeDto: SelectAccountTypeDto, @Request() req: OnboardingRequest) {

  }

  @UseGuards(PinGuard)
  @Post("pin")
  addPin(@Body() addPin: AddPinDto, @Request() req: OnboardingRequest) {

  }

  @UseGuards(SecurityQuestionGuard)
  @Post("security-question")
  addSecurityQuestion(@Body() addSecurityQuestionDto: AddSecurityDto, @Request() req: OnboardingRequest) {

  }

  @UseGuards(ProfilePictureGuard)
  @Post("profile-picture")
  profilePicture(@Body() addProfilePicture: AddProfilePictureDto, @Request() req: OnboardingRequest) {

  }
  @Post("kyc")
  addKYC(@Body() completeKycDto: CompleteKycDto, @Request() req: OnboardingRequest) {

  }

  @UseGuards(SelectEngineeringTypeGuard)
  @Post("engineering-type")
  updateEngineeringType(@Body() addEngineeringTypeDto: AddEngineeringTypeDto, @Request() req: OnboardingRequest) {

  }

  @UseGuards(SelectSkillsGuard)
  @Post("skills")
  updateSkills(@Body() addSkillsDto: AddSkillsDto, @Request() req: OnboardingRequest) {

  }

}
