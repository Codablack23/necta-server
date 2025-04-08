/* eslint-disable prettier/prettier */
import { Injectable } from '@nestjs/common';
import { UserEntity } from 'src/entities/user.entity';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { AddProfileDto, SelectAccountTypeDto } from './dto/onboarding.dto';
import { AuthUser } from 'src/types';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientEntity } from 'src/entities/client.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';



@Injectable()
export class OnboardingService {

    constructor(
        @InjectRepository(UserEntity)
        private userRepository:Repository<UserEntity>,
        @InjectRepository(ClientEntity)
        private clientRepository:Repository<ClientEntity>,
        @InjectRepository(WorkerEntity)
        private workerRepository:Repository<WorkerEntity>,
        @InjectRepository(ContractorEntity)
        private contractorRepository:Repository<ContractorEntity>,
        private onboardingProvider: OnboardingProvider
    ){}

    getOnboardingStatus(user:Omit<UserEntity, "password">){
        return this.onboardingProvider.getOnboardingStatus(user)
    }

    addPin(){

    }
    selectAccountType(selectAccountType:SelectAccountTypeDto,user:AuthUser){
        

    }
    addProfile(profileDto:AddProfileDto,user:AuthUser){

    }
    addProfilePicture(){

    }
    addSecurityQuestion(){

    }
    addKYC(){

    }
    addSkills(){

    }
}
