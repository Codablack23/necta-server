import { Module } from '@nestjs/common';
import { JobPostingsService } from './job-postings.service';
import { JobPostingsController } from './job-postings.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { JobPostingEntity } from 'src/entities/job_posting.entity';
import { JobPostingApplicationEntity } from 'src/entities/job_posting_application.entity';
import { WalletEntity } from 'src/entities/wallet.entity';
import { TransactionEntity } from 'src/entities/transactions.entity';
import { ApplicationResumeEntity } from 'src/entities/resumes.entity';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { MilestoneEntity } from 'src/entities/milestones.entity';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { JobPostSkillEntity } from 'src/entities/job_post_skills.entity';
import { ProjectFileEntity } from 'src/entities/project_files.entity';
import { ServiceProviderEntity } from 'src/entities/service_providers.entity';
import { ConversationParticipantEntity } from 'src/entities/participants.entity';

@Module({
  imports: [
    NotificationsModule,
    TypeOrmModule.forFeature([
      UserEntity,
      JobPostingEntity,
      JobPostingApplicationEntity,
      WalletEntity,
      ServiceProviderEntity,
      TransactionEntity,
      JobPostSkillEntity,
      ApplicationResumeEntity,
      JobOffersEntity,
      UserEntity,
      ProjectFileEntity,
      ConversationEntity,
      ConversationParticipantEntity,
      MilestoneEntity,
    ]),
  ],
  controllers: [JobPostingsController],
  providers: [JobPostingsService],
})
export class JobPostingsModule {}
