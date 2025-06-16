/* eslint-disable prettier/prettier */
import { Module } from '@nestjs/common';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/entities/user.entity';
import { OnboardingProvider } from 'src/providers/onboarding.provider';

@Module({
  imports:[
    TypeOrmModule.forFeature([
      UserEntity
    ])
  ],
  controllers: [ServicesController],
  providers: [ServicesService,OnboardingProvider],
})
export class ServicesModule {}
