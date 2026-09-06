/* eslint-disable prettier/prettier */
import { Controller, Get, Body, Patch, UseGuards, Request, Post, Query } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdatePasswordDto, UpdatePinDto, UpdateProfilePictureDto, UpdateUserDto, UpdateUserLocationDto, VerifyPinDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { AuthRequest } from 'src/types';
import { AddBvnDto, AddClientPreferenceDto, AddSecurityDto, CompleteKycDto, SwitchStatusQuery } from 'src/onboarding/dto/onboarding.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { SensitiveActionGuard } from 'src/guards/sensitive-actions';



@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Get("me")
  getUserProfile(@Request() req: AuthRequest) {
    return this.userService.getProfile(req.user);
  }
  @Get("profile/status")
  getProfileStatus(@Request() req: AuthRequest) {
    return this.userService.getProfileStatus(req.user);
  }

  @Post("client-profile")
  addClientProfile(@Request() req: AuthRequest) {
    return this.userService.addClientProfile(req.user.id);
  }

  @Get("kyc/status")
  getKYCStatus(@Request() req: AuthRequest) {
    return this.userService.getKYCStatus(req.user.id);
  }
  @Get("switch/status")
  getSwitchStatus(@Request() req: AuthRequest, @Query() query:SwitchStatusQuery) {
    return this.userService.getSwitchStatus(req.user.id,query);
  }
  @Post('kyc')
  verifyKYC(@Body() completeKycDto: CompleteKycDto, @Request() req: AuthRequest) {
    return this.userService.updateKyc(req.user.id, completeKycDto);
  }
  @Post('kyc')
  addBvn(@Body() dto: AddBvnDto, @Request() req: AuthRequest) {
    return this.userService.addBvn(req.user.id, dto);
  }

  @Patch('me')
  updateProfile(@Body() updateUserDto: UpdateUserDto, @Request() req: AuthRequest) {
    return this.userService.update(req.user, updateUserDto);
  }

  @Patch('profile-picture')
  updateProfilePicture(@Body() updateProfilePictureDto: UpdateProfilePictureDto, @Request() req: AuthRequest) {
    return this.userService.updateProfilePicture(req.user, updateProfilePictureDto);
  }
  
  @Patch('avatar')
  updateAvatar(@Body() updateProfilePictureDto: UpdateProfilePictureDto, @Request() req: AuthRequest) {
    return this.userService.updateProfilePicture(req.user, updateProfilePictureDto);
  }

  @Get('location')
  getLocation(@Request() req: AuthRequest) {
    return this.userService.getLocation(req.user);
  }
  
  @Patch('location')
  updateLocation(@Body() locationDto: UpdateUserLocationDto, @Request() req: AuthRequest) {
    return this.userService.updateLocation(req.user, locationDto);
  }

  @UseGuards(SensitiveActionGuard)
  @Post('password')
  requestPasswordChange(@Body() updatePasswordDto: UpdatePasswordDto, @Request() req: AuthRequest) {
    return this.userService.changePassword(req.user.id, updatePasswordDto);
  }
  
  @UseGuards(SensitiveActionGuard)
  @Patch('password')
  updatePassword(@Body() updatePasswordDto: UpdatePasswordDto, @Request() req: AuthRequest) {
    return this.userService.changePassword(req.user.id, updatePasswordDto);
  }

  @UseGuards(SensitiveActionGuard)
  @Patch('security-question')
  updateSecurityQuestion(@Body() updateSecurityQuestion: AddSecurityDto, @Request() req: AuthRequest) {
    return this.userService.updateSecurityQuestion(req.user.id, updateSecurityQuestion);
  }

  @UseGuards(SensitiveActionGuard)
  @Patch('pin')
  updatePin(@Body() updatePinDto: UpdatePinDto, @Request() req: AuthRequest) {
    return this.userService.changePin(req.user.id, updatePinDto);
  }
  @Get('preference')
  getUserPreferences(@Request() req: AuthRequest) {
    return this.userService.getPreferences(req.user.id);
  }
  @Patch('preference')
  updatePreferences(@Body() preference: AddClientPreferenceDto, @Request() req: AuthRequest) {
    return this.userService.updatePreferences(req.user.id, preference);
  }
  @Patch('pin/verify')
  verifyPin(@Body() updatePinDto: VerifyPinDto, @Request() req: AuthRequest) {
    return this.userService.verifyPin(req.user.id, updatePinDto);
  }
  
  @Post('pin/verify')
  verifyUserPin(@Body() updatePinDto: VerifyPinDto, @Request() req: AuthRequest) {
    return this.userService.verifyPin(req.user.id, updatePinDto);
  }

}
