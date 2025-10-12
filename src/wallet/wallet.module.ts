/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { WalletController } from './wallet.controller';
import { TransactionEntity } from 'src/entities/transactions.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { UserEntity } from 'src/entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { PaymentEntity } from 'src/entities/payment.entity';
import { SensitiveActionGuard } from 'src/guards/sensitive-actions';
import { AuthModule } from 'src/auth/auth.module';
import { SensitiveTokenEntity } from 'src/entities/sensitive_token.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TransactionEntity,
      WalletEntity,
      UserEntity,
      PaymentEntity,
      SensitiveTokenEntity
    ]),
    AuthModule
  ],
  controllers: [WalletController],
  providers: [WalletService,OnboardingProvider,SensitiveActionGuard],
  exports:[WalletService]
})
export class WalletModule { }
