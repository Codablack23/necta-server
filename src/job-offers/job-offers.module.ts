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
import { ConversationEntity } from 'src/entities/conversations.entity';
import { WorkerReviews } from 'src/entities/reviews.entity';
import { TerminationRequestEntity } from 'src/entities/termination_request.entity';
import { DisputeEntity } from 'src/entities/disputes.entity';
import { IssueEntity } from 'src/entities/issues.entity';
import { ServiceProviderEntity } from 'src/entities/service_providers.entity';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { ConversationParticipantEntity } from 'src/entities/participants.entity';
import { ProjectFileEntity } from 'src/entities/project_files.entity';
import { JobLocationEntity } from 'src/entities/job_location.entity';
import { EarningsModule } from 'src/earnings/earnings.module';

@Module({
  imports: [
    NotificationsModule,
    EarningsModule,
    TypeOrmModule.forFeature([
      JobOffersEntity,
      MilestoneEntity,
      ConversationEntity,
      ConversationParticipantEntity,
      UserEntity,
      WalletEntity,
      ProjectFileEntity,
      WorkerReviews,
      JobLocationEntity,
      TransactionEntity,
      TerminationRequestEntity,
      DisputeEntity,
      IssueEntity,
      ServiceProviderEntity
    ])
  ],
  exports:[JobOffersService],
  controllers: [JobOffersController],
  providers: [JobOffersService],
})
export class JobOffersModule { }
