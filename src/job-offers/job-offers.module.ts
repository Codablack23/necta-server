/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { JobOffersService } from './job-offers.service';
import { JobOffersController } from './job-offers.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { MilestoneEntity } from 'src/entities/milestones.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { TransactionEntity } from 'src/entities/transactions.entity';
import { UserEntity } from 'src/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      JobOffersEntity,
      MilestoneEntity,
      UserEntity,
      WalletEntity,
      TransactionEntity,
    ])
  ],
  controllers: [JobOffersController],
  providers: [JobOffersService],
})
export class JobOffersModule { }
