/* eslint-disable prettier/prettier */
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  CreateUserDto,
  ForgotPasswordDto,
  GoogleLoginDto,
  ResetPasswordDto,
  VerifyForgotPasswordDto,
} from '../dto/auth.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import * as bcrypt from 'bcrypt';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { OtpService } from './otp.service';
import { MailProvider } from 'src/providers/mailer.provider';
import { GoogleAuthService } from './oauth.service';
import {
  sensitiveActions,
  SensitiveActionType,
  SensitiveTokenEntity,
} from 'src/entities/sensitive_token.entity';
import { randomBytes } from 'crypto';
import { DateTime } from 'luxon';
import { MailTemplateProvider } from 'src/providers/mailer-template.provider';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(SensitiveTokenEntity)
    private sensitiveTokenRepo: Repository<SensitiveTokenEntity>,
    private jwtService: JwtService,
    private onboardingProvider: OnboardingProvider,
    private otpService: OtpService,
    private googleAuthService: GoogleAuthService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    await this.checkForExistingUser(createUserDto.email);

    const newUserInstance = await this.userRepository.create({
      ...createUserDto,
    });

    const newUser = await this.userRepository.save(newUserInstance);

    const user = this.removePasswordFromUserObject(newUser);

    const res = await this.loginUser(user);

    return ResponseProvider.getSuccessResponse({
      data: res.data,
      message: 'registration completed successfully',
    });
  }

  async loginUser(user: any) {
    const token = this.jwtService.sign(user);
    if (user.account_type == 'ADMIN') {
      return ResponseProvider.getSuccessResponse({
        data: {
          token,
          user,
        },
        message: 'Login successful',
      });
    }
    const onboarding = this.onboardingProvider.getOnboardingStatus(user);

    const userData = { ...user };
    if (!onboarding.completed) {
      userData.onboarding = onboarding;
    }

    return ResponseProvider.getSuccessResponse({
      data: {
        token,
        user: userData,
      },
      message: 'Login successful',
    });
  }
  async getUserAuth(user: any) {
    if (user.account_type == 'ADMIN') {
      const token = this.jwtService.sign(user);

      return ResponseProvider.getSuccessResponse({
        data: {
          token,
          user,
        },
        message: 'User Logged in',
      });
    }

    const onboarding = this.onboardingProvider.getOnboardingStatus(user);
    const userData = { ...user };
    if (!onboarding.completed) {
      userData.onboarding = onboarding;
    }

    const token = this.jwtService.sign(user);

    return ResponseProvider.getSuccessResponse({
      data: {
        token,
        user: userData,
      },
      message: 'User Logged in',
    });
  }
  sendEmailVerification() {
    return `This action returns all auth`;
  }
  verifyEmail() {
    return `This action returns all auth`;
  }

  async checkForExistingUser(email: string) {
    const user = await this.userRepository.findOne({
      where: { email },
    });
    if (user) {
      throw new BadRequestException({
        status: 'failed',
        message: 'user already exist',
      });
    }
  }
  async verifyUser(userId: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
    });
    user.email_verified = true;
    await this.userRepository.save(user);
  }

  private removePasswordFromUserObject<T extends Record<string, any>>(
    object: T,
  ) {
    return Object.keys(object).reduce(
      (acc, key) => {
        if (key !== 'password') {
          acc[key as Exclude<keyof T, 'password'>] = object[key];
        }
        return acc;
      },
      {} as Omit<T, 'password'>,
    );
  }

  async validateLoginDetails(createUserDto: CreateUserDto) {
    const user = await this.userRepository.findOne({
      where: { email: createUserDto.email },
      relations: {
        client_profile: true,
        worker_profile: true,
        contractor_profile: true,
        kyc: true,
        wallet: true,
        admin_profile:true,
        permissions:true,
      },
    });

    if (!user)
      throw new UnauthorizedException({
        status: 'failed',
        message: 'user does not exist',
      });

    const isPasswordValid = await bcrypt.compare(
      createUserDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException({
        status: 'failed',
        message:
          'incorrect credentials please check your details and try again',
      });
    }

    return this.removePasswordFromUserObject(user);
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto) {
    const user = await this.userRepository.findOne({
      where: {
        email: forgotPasswordDto.email,
      },
    });

    if (!user) throw new BadRequestException('User does not exist');

    const otp = await this.otpService.generateOtp(user);

    const otpMailTemplate = MailTemplateProvider.otpVerification({
      purpose:"Reset Password",
      otp
    })

    await MailProvider.sendMail({
      to: user.email,
      subject: 'Forgot Password',
      html: otpMailTemplate,
    });

    return ResponseProvider.getSuccessResponse({
      data: {
        email: forgotPasswordDto.email,
      },
      message: 'Forgot password request send successfully',
    });
  }

  async loginWithGoogle(googleLoginDto: GoogleLoginDto) {
    const payload: any = await this.googleAuthService.verifyGoogleToken(
      googleLoginDto.access_token,
    );
    const user = await this.userRepository.findOne({
      where: {
        email: payload.email,
      },
    });
    if (user) {
      return this.loginUser(user);
    }
    const newUserInstance = this.userRepository.create({
      email: user.email,
      password: user.email,
    });
    const newUser = await this.userRepository.save(newUserInstance);
    return this.loginUser(newUser);
  }

  async verifyForgotPasswordOtp(verifyOtpDto: VerifyForgotPasswordDto) {
    const user = await this.userRepository.findOne({
      where: {
        email: verifyOtpDto.email,
      },
    });

    if (!user) throw new BadRequestException('Invalid Otp, code not exist');

    await this.otpService.verifyOtp(user.id, verifyOtpDto.otp);

    return ResponseProvider.getSuccessResponse({
      data: {
        email: verifyOtpDto.email,
      },
      message: 'Otp verified request sent successfully',
    });
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto) {
    const user = await this.userRepository.findOne({
      where: {
        email: resetPasswordDto.email,
      },
    });

    if (!user) throw new BadRequestException('Invalid Otp code not exist');

    await this.otpService.validateOtp(user.id, resetPasswordDto.otp);

    const newPassword = await bcrypt.hash(resetPasswordDto.password, 10);

    user.password = newPassword;

    await this.userRepository.save(user);
    await this.otpService.invalidateOtp(user.id);

    return ResponseProvider.getSuccessResponse({
      data: {
        email: resetPasswordDto.email,
      },
      message: 'Password Reset successfully',
    });
  }
  async changePassword(userId:string, password: string) {
    const user = await this.userRepository.findOne({
      where: {
        id:userId,
      },
    });

    if (!user) throw new BadRequestException('Sorry you are not logged in');
    if(user.password_changed) throw new ForbiddenException("You have already changed your password")

    const newPassword = await bcrypt.hash(password, 10);

    user.password = newPassword;
    user.password_changed = true;

    await this.userRepository.save(user);


    return ResponseProvider.getSuccessResponse({
      message: 'Password Changed successfully',
    });
  }
  async generateSensitiveToken(action: SensitiveActionType, user: UserEntity) {
    if (!sensitiveActions.includes(action)) {
      return null; // or throw an error
    }

    // Clean up any existing tokens for this user/action
    await this.sensitiveTokenRepo.delete({
      user: { id: user.id },
      action,
    });

    // Generate new token
    const token = randomBytes(32).toString('base64url');
    const expires_at = DateTime.now().plus({ minutes: 5 }).toJSDate();

    const sensitiveToken = this.sensitiveTokenRepo.create({
      token,
      action,
      user,
      expires_at,
    });

    const savedToken = await this.sensitiveTokenRepo.save(sensitiveToken);

    return savedToken.token;
  }
  async validateSensitiveToken(
    userId: string,
    token: string,
    action: SensitiveActionType,
  ) {
    const sensitiveToken = await this.sensitiveTokenRepo.findOne({
      where: {
        token,
        action,
        user: { id: userId },
      },
    });

    if (!sensitiveToken) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'Verification failed or expired. Please try again.',
        }),
      );
    }

    const now = DateTime.now();
    if (now > DateTime.fromJSDate(sensitiveToken.expires_at)) {
      throw new ForbiddenException(
        ResponseProvider.getFailedResponse({
          message: 'Verification failed or expired. Please try again.',
        }),
      );
    }
  }
  async invalidateSensitiveToken(
    userId: string,
    token: string,
    action: SensitiveActionType,
  ) {
    try {
      const sensitiveToken = await this.sensitiveTokenRepo.findOne({
        where: {
          token,
          action,
          user: { id: userId },
        },
      });

      if (sensitiveToken) {
        await this.sensitiveTokenRepo.remove(sensitiveToken);
      }
    } catch (error) {
      console.error(`Could not invalidate token ${token}`);
    }
  }
}
