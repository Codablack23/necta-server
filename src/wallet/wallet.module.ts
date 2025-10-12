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

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TransactionEntity,
      WalletEntity,
      UserEntity,
      PaymentEntity
    ])
  ],
  controllers: [WalletController],
  providers: [WalletService,OnboardingProvider],
  exports:[WalletService]
})
export class WalletModule { }
