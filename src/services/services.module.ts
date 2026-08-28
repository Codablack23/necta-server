/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { WalletEntity } from 'src/entities/wallet.entity';
import { ContractorEntity } from '../entities/contractor.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { KycEntity } from 'src/entities/kyc.entity';
import { WorkerSeeder } from 'src/seeders/seeders.services';
import { WorkerJobsEntity } from 'src/entities/works.entity';
import { ConversationEntity } from 'src/entities/conversations.entity';
import { WorkerReviews } from 'src/entities/reviews.entity';
import { JobOffersEntity } from 'src/entities/offers.entity';
import { ServiceProviderEntity } from 'src/entities/service_providers.entity';
import { ServiceProviderSkillEntity } from 'src/entities/service_provider_skill.entity';
import { ProfessionalLicenseEntity } from 'src/entities/license.entity';

@Module({
  imports:[
    TypeOrmModule.forFeature([
      UserEntity,
      WalletEntity,
      ContractorEntity,
      WorkerJobsEntity,
      ConversationEntity,
      WorkerEntity,
      KycEntity,
      WorkerReviews,
      JobOffersEntity,
      ServiceProviderSkillEntity,
      ProfessionalLicenseEntity,
      WalletEntity,
      ServiceProviderEntity,
    ])
  ],
  controllers: [ServicesController],
  providers: [ServicesService,OnboardingProvider,WorkerSeeder],
})
export class ServicesModule {}
