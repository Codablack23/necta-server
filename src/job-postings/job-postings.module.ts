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

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      JobPostingEntity,
      JobPostingApplicationEntity,
      WalletEntity,
      TransactionEntity,
      ApplicationResumeEntity,
    ]),
  ],
  controllers: [JobPostingsController],
  providers: [JobPostingsService],
})
export class JobPostingsModule {}
