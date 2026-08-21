/* eslint-disable prettier/prettier */
import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
  Param,
} from '@nestjs/common';
import { AuthService } from './auth.services.ts/auth.service';
import { ChangePasswordDto, CreateUserDto, ForgotPasswordDto, GoogleLoginDto, ResetPasswordDto, VerifyForgotPasswordDto, VerifyOtpDto } from './dto/auth.dto';
import { AuthGuard } from '@nestjs/passport';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { ResponseProvider } from 'src/providers/response.provider';
import { ApiBearerAuth, ApiBody, ApiParam } from '@nestjs/swagger';
import { OtpService } from './auth.services.ts';
import { MailProvider } from 'src/providers/mailer.provider';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { MailTemplateProvider } from 'src/providers/mailer-template.provider';
import { AuthRequest } from 'src/types';


@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly otpService: OtpService,
    private readonly onboardingProvider: OnboardingProvider,
  ) { }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  getAuth(@Request() request: Request & { user: any }) {
    return this.authService.getUserAuth(request.user)
  }
  
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get("status")
  getAuthStatus(@Request() request: Request & { user: any }) {
    return this.authService.getUserAuth(request.user)
  }

  @UseGuards(AuthGuard("local"))
  @ApiBody({ type: CreateUserDto })
  @Post("login")
  login(@Request() req: any) {
    return this.authService.loginUser(req.user);
  }

  @ApiBody({ type: GoogleLoginDto })
  @Post("google-login")
  loginWithGoogle(@Body() googleLoginDto: GoogleLoginDto) {
    return this.authService.loginWithGoogle(googleLoginDto);
  }

  @Post("logout")
  logout() {
  }

  @Post("register")
  async register(@Body() createUserDto: CreateUserDto) {
    const response = await this.authService.register(createUserDto);
    const otp = await this.otpService.generateOtp(response.data.user)

     const otpMailTemplate = MailTemplateProvider.otpVerification({
      otp,
      purpose:"Email Verification"
    })

    await MailProvider.sendMail({
      to: response.data.user.email,
      subject: "Email Verification",
      html: otpMailTemplate
    })
    return response;
  }

  @ApiParam({ required: true, name: "email" })
  @Post("verify-email/:email")
  async verifyExistingEamil(@Param("email") email: string) {
    await this.authService.checkForExistingUser(email);
    return ResponseProvider.getSuccessResponse({ message: "Email availble for use" });
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post("otp")
  async generateOtp(@Request() request: AuthRequest) {
    const otp = await this.otpService.generateOtp(request.user)

    const otpMailTemplate = MailTemplateProvider.otpVerification({
      otp,
      purpose:"Email Verification"
    })

    await MailProvider.sendMail({
      to: request.user.email,
      subject: "Email Verification",
      html: otpMailTemplate
    })

    return ResponseProvider.getSuccessResponse({ message: "otp generated successfully" })
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: VerifyOtpDto })
  @Post("otp/verify")
  async verifyOtp(@Body() verifyOtpDto: VerifyOtpDto, @Request() request: Request & { user: any }) {
    await this.otpService.verifyOtp(request.user.id, verifyOtpDto.otp)
   
    if (verifyOtpDto.action) {
      const sensitive_action_token = await this.authService.generateSensitiveToken(verifyOtpDto.action, request.user)
      return ResponseProvider.getSuccessResponse({
        message: "Otp Verified successfully",
        data: {
          sensitive_action_token
        }
      });
    }

    return ResponseProvider.getSuccessResponse({
      message: "Otp Verified successfully",
    });
  } 
  
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: ChangePasswordDto })
  @Post("change-password")
  async changePassword(@Body() changePasswordDto: ChangePasswordDto, @Request() request: Request & { user: any }) {
    return this.authService.changePassword(request.user.id, changePasswordDto.password)
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: VerifyOtpDto })
  @Post("/verify")
  async verifyUser(@Body() verifyOtpDto: VerifyOtpDto, @Request() request: Request & { user: any }) {
    await this.otpService.verifyOtp(request.user.id, verifyOtpDto.otp)
    await this.authService.verifyUser(request.user.id)
    await this.otpService.invalidateOtp(request.user.id)
    return ResponseProvider.getSuccessResponse({ message: "Otp Verified successfully" });
  }

  @Post("forgot-password")
  initiateForgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post("forgot-password/otp/verify")
  verifyForgotPassword(@Body() verifyForgotPassword: VerifyForgotPasswordDto) {
    return this.authService.verifyForgotPasswordOtp(verifyForgotPassword);
  }

  @Post("reset-password")
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }
}
