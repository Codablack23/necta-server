/* eslint-disable prettier/prettier */
import { Controller, Get, Body, Patch, UseGuards, Request, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdatePasswordDto, UpdatePinDto, UpdateUserDto, VerifyPinDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { AuthRequest } from 'src/types';
import { CompleteKycDto } from 'src/onboarding/dto/onboarding.dto';
import { ApiBearerAuth } from '@nestjs/swagger';



@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Get("me")
  getUserProfile(@Request() req: AuthRequest) {
    return this.userService.getProfile(req.user);
  }
  @Get("kyc/status")
  getKYCStatus(@Request() req: AuthRequest) {
    return this.userService.getKYCStatus(req.user.id);
  }
  @Post('kyc')
  verifyKYC(@Body() completeKycDto: CompleteKycDto, @Request() req: AuthRequest) {
    return this.userService.updateKyc(req.user.id, completeKycDto);
  }

  @Patch('me')
  updateProfile(@Body() updateUserDto: UpdateUserDto, @Request() req: AuthRequest) {
    return this.userService.update(req.user, updateUserDto);
  }

  @Patch('password')
  updatePassword(@Body() updatePasswordDto: UpdatePasswordDto, @Request() req: AuthRequest) {
    return this.userService.changePassword(req.user.id, updatePasswordDto);
  }
  @Patch('security-question')
  updateSecurityQuestion(@Body() updatePasswordDto: UpdatePasswordDto, @Request() req: AuthRequest) {
    return this.userService.changePassword(req.user.id, updatePasswordDto);
  }
  @Patch('pin')
  updatePin(@Body() updatePinDto: UpdatePinDto, @Request() req: AuthRequest) {
    return this.userService.changePin(req.user.id, updatePinDto);
  }  
  @Patch('pin/verify')
  verifyPin(@Body() updatePinDto: VerifyPinDto, @Request() req: AuthRequest) {
    return this.userService.verifyPin(req.user.id, updatePinDto);
  }

}
