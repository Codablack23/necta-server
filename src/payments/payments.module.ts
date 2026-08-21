/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentEntity } from 'src/entities/payment.entity';
import { UserEntity } from 'src/entities/user.entity';
import { WalletModule } from 'src/wallet/wallet.module';
import { JobOffersModule } from 'src/job-offers/job-offers.module';

@Module({
  imports: [
    JobOffersModule,
    TypeOrmModule.forFeature([
      PaymentEntity,
      UserEntity,
    ]),
    WalletModule
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
