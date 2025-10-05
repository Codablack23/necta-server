/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { AuthService } from './auth.services.ts/auth.service';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { JWT_EXPIRATION } from 'src/config/constants.config';
import { ENVIRONMENT } from 'src/config/env.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { LocalStrategy } from 'src/strategy/local.strategy';
import { JwtStrategy } from 'src/strategy/jwt.strategy';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { OtpEntity } from 'src/entities/otp.entity';
import { MailProvider } from 'src/providers/mailer.provider';
import { GoogleAuthService, OtpService } from './auth.services.ts';
import { SensitiveTokenEntity } from 'src/entities/sensitive_token.entity';
import { SensitiveActionGuard } from 'src/guards/sensitive-actions';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity,OtpEntity,SensitiveTokenEntity]),
    PassportModule,
    JwtModule.register({
      secret: ENVIRONMENT.SECRETS.JWT_SECRET,
      signOptions: { expiresIn: `${JWT_EXPIRATION}s` }
    })
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    OtpService,
    LocalStrategy,
    JwtStrategy,
    OnboardingProvider,
    MailProvider,
    GoogleAuthService,
    SensitiveActionGuard
  ],
  exports: [SensitiveActionGuard,AuthService],
})
export class AuthModule { }
