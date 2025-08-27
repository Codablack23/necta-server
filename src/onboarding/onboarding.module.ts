/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { OnboardingController } from './onboarding.controller';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { ClientEntity } from 'src/entities/client.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import { KycEntity } from 'src/entities/kyc.entity';


@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      ClientEntity,
      WorkerEntity,
      ContractorEntity,
      KycEntity
    ])
  ],
  controllers: [OnboardingController],
  providers: [
    OnboardingService,
    OnboardingProvider,
  ],
})
export class OnboardingModule {}
