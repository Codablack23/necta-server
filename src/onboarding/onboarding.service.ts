/* eslint-disable prettier/prettier */
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { UserEntity } from 'src/entities/user.entity';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { AddPinDto, AddProfileDto, AddProfilePictureDto, SelectAccountTypeDto, AddSkillsDto, AddSecurityDto, CompleteKycDto, AddEngineeringTypeDto, AddClientPreferenceDto, AddLicenseDto } from './dto/onboarding.dto';
import { AuthUser } from 'src/types';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientEntity } from 'src/entities/client.entity';
import { WorkerEntity } from 'src/entities/worker.entity';
import { ContractorEntity } from 'src/entities/contractor.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import * as bcrypt from 'bcrypt';
import { AccountType } from 'src/types/accounts.type';
import { KycEntity } from 'src/entities/kyc.entity';

interface RepoMap {
    [key: string]: Repository<WorkerEntity | ClientEntity | ContractorEntity>
}

@Injectable()
export class OnboardingService {

    constructor(
        @InjectRepository(UserEntity)
        private userRepository: Repository<UserEntity>,
        @InjectRepository(ClientEntity)
        private clientRepository: Repository<ClientEntity>,
        @InjectRepository(WorkerEntity)
        private workerRepository: Repository<WorkerEntity>,
        @InjectRepository(ContractorEntity)
        private contractorRepository: Repository<ContractorEntity>,

        @InjectRepository(KycEntity)
        private kycRepository: Repository<KycEntity>,

        private onboardingProvider: OnboardingProvider
    ) { }

    private repoMap: RepoMap = {
        [AccountType.CLIENT]: this.clientRepository,
        [AccountType.WORKER]: this.workerRepository,
        [AccountType.CONTRACTOR]: this.contractorRepository
    }

    getOnboardingStatus(user: Omit<UserEntity, "password">) {
        return this.onboardingProvider.getOnboardingStatus(user)
    }

    async addPin(userId: string, addPin: AddPinDto) {

        const pin = await bcrypt.hash(addPin.pin, 10)
        await this.userRepository.update({ id: userId, }, { pin })
        return ResponseProvider.getSuccessResponse({
            data: { pin: addPin.pin },
            message: "Pin added successfully"
        })
    }

    async selectAccountType(userId: string, selectAccountType: SelectAccountTypeDto) {

        const account_type = selectAccountType.account_type

        await this.userRepository.update({ id: userId, }, {
            account_type
        })

        const repo = this.repoMap[account_type]
        const profile = repo.create({})
        await repo.save(profile)

        return ResponseProvider.getSuccessResponse({
            data: { account_type },
            message: "Account Type added successfully"
        })
    }

    async addEngineeringLicense(userId: string, addLicenseDto: AddLicenseDto) {

        const userProfile = await this.userRepository.findOne({
            where:{
                id:userId
            }
        })
        const contractor_profile = await this.contractorRepository.findOne({
            where: {
                user: { id: userId }
            },
            relations: { user: true }
        })

        if(!userProfile) throw new UnauthorizedException("Invalid User Account")

        if (!contractor_profile) throw new BadRequestException("Invalid user account");
        contractor_profile.license = addLicenseDto.license_files
        userProfile.contractor_profile = contractor_profile;

        await this.contractorRepository.save(contractor_profile)
        await this.userRepository.save(userProfile);

        return ResponseProvider.getSuccessResponse({
            data: { addLicenseDto },
            message: "License added successfully"
        })
    }
    async addProfile(profileDto: AddProfileDto, user: AuthUser) {
        const data = await this.updateProfile(user, profileDto)
        return ResponseProvider.getSuccessResponse({
            data,
            message: "Profile Added successfully"
        })
    }
    async addProfilePicture(user: AuthUser, profilePictureDto: AddProfilePictureDto) {
        const data = await this.updateProfilePicture(user, profilePictureDto)
        return ResponseProvider.getSuccessResponse({
            data,
            message: "Profile picture updated successfully"
        })
    }
    async addSecurityQuestion(user: AuthUser, addSecurityDto: AddSecurityDto) {

        const security_question_answer = await bcrypt.hash(addSecurityDto.security_question_answer, 10)
        await this.userRepository.update({ id: user.id }, {
            security_question: addSecurityDto.security_question,
            security_question_answer
        })

        return ResponseProvider.getSuccessResponse({
            data: {
                security_question_details: addSecurityDto,
            },
            message: "Security question updated successfully"
        })
    }


    async addKYC(user: AuthUser, completeKycDto: CompleteKycDto) {
        const kycInstance = this.kycRepository.create({
            user: {
                id: user.id
            },
            id_number: completeKycDto.id_number,
            id_type: completeKycDto.id_type,
            id_selfie: completeKycDto.id_photo,
            is_verified: true
        })

        const kyc = await this.kycRepository.save(kycInstance)
        await this.userRepository.update({ id: user.id }, { kyc:kycInstance })

        return ResponseProvider.getSuccessResponse({
            data: { kyc },
            message: "KYC Updated successfully"
        })
    }
    async addSkills(user: AuthUser, addSkillsDto: AddSkillsDto) {

        const skills = addSkillsDto.skills
        let workerProfile = await this.workerRepository.findOne({
            where: { user: { id: user.id } },
            relations: ["user"]
        })

        if (!workerProfile) {
            workerProfile = this.workerRepository.create({
                user,
                skills,
            })
        } else {
            workerProfile.skills = skills
        }

        await this.workerRepository.save(workerProfile)
        await this.userRepository.update({ id: user.id }, { worker_profile: workerProfile })

        return ResponseProvider.getSuccessResponse({
            message: "Skills Updated successfully"
        })
    }

    async addEngineeringType(user: AuthUser, addSkillsDto: AddEngineeringTypeDto) {
        const engineering_type = addSkillsDto.engineering_type



        let engineeringProfile = await this.contractorRepository.findOne({
            where: { user: { id: user.id } },
            relations: ["user"]
        })

        if (engineeringProfile) {
            engineeringProfile.engineering_type = engineering_type

        } else {
            engineeringProfile = this.contractorRepository.create({ engineering_type })
        }

        await this.contractorRepository.save(engineeringProfile)
        await this.userRepository.update({ id: user.id }, { contractor_profile: engineeringProfile })


        return ResponseProvider.getSuccessResponse({
            data: { engineeringProfile },
            message: "Engineering profile updated successfully"
        })
    }
    async addPreference(user: AuthUser, addClientPreferenceDto: AddClientPreferenceDto) {
        const { worker_preference, contractor_preference } = addClientPreferenceDto

        const clientProfile = await this.clientRepository.findOne({
            where: { user: { id: user.id } },
            relations: ["user"]
        })

        clientProfile.worker_preference = worker_preference
        clientProfile.contractor_preference = contractor_preference

        await this.clientRepository.save(clientProfile)

        return ResponseProvider.getSuccessResponse({
            message: "Client preferences updated successfully"
        })
    }



    private getRepoMap(user: AuthUser) {
        const repoMap: RepoMap = {
            [AccountType.CLIENT]: this.clientRepository,
            [AccountType.WORKER]: this.workerRepository,
            [AccountType.CONTRACTOR]: this.contractorRepository
        }

        const repo = repoMap[user.account_type]
        return repo
    }

    private async updateProfile(user: AuthUser, profileDto: AddProfileDto) {
        const repo = this.getRepoMap(user)
        let profileInstance = await repo.findOne({
            where: {
                user: {
                    id: user.id
                }
            }
        })

        if (profileInstance) {
            profileInstance.country = profileDto.country
            profileInstance.firstname = profileDto.firstname
            profileInstance.lastname = profileDto.lastname
            profileInstance.phone_number = profileDto.phone_number
        } else {
            profileInstance = repo.create({
                user,
                ...profileDto,
            })
        }

        const profile = await repo.save(profileInstance)
        return {
            [user.account_type.toLowerCase()]: profile
        }
    }

    private async updateProfilePicture(user: AuthUser, profilePictureDto: AddProfilePictureDto) {

        const { profile_picture } = profilePictureDto
        const repo = this.getRepoMap(user)
        const profile = await repo.findOne({
            where: { user: { id: user.id } },
            relations: { user: true }
        })

        profile.profile_picture = profile_picture

        await repo.save(profile)

        return { profile_picture }
    }
}
