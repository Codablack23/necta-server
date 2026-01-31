/* eslint-disable prettier/prettier */

import { Injectable } from "@nestjs/common";
import { UserEntity } from "src/entities/user.entity";
import { onboardingStatus, OnboardingStatusSchema, StepKey, StepObject } from "src/schemas/onboarding.schema";
import { AccountType } from "src/types/accounts.type";

@Injectable()
export class OnboardingProvider {
    getOnboardingStatus(user: Omit<UserEntity, "password">) {
        const userOnboardingStatus = onboardingStatus[user.account_type]

        if (userOnboardingStatus.accountType === AccountType.PENDING) {
            return userOnboardingStatus;
        }
        if (userOnboardingStatus.accountType === AccountType.CLIENT) {
            return this.getClientOnboardingStatus(user, userOnboardingStatus)
        }
        if (userOnboardingStatus.accountType === AccountType.WORKER) {
            return this.getWorkerOnboardingStatus(user, userOnboardingStatus)
        }
        if (userOnboardingStatus.accountType === AccountType.CONTRACTOR) {
            return this.getContractorOnboardingStatus(user, userOnboardingStatus)
        }
    }

    private getClientOnboardingStatus(user: Omit<UserEntity, "password">, userOnboardingStatus: OnboardingStatusSchema) {

        const profile = user.client_profile

        const preference =  profile?.worker_preference?.length > 0 && profile?.contractor_preference?.length > 0

        const steps: typeof userOnboardingStatus.steps = {
            ...userOnboardingStatus.steps,
            profile: (!!profile) && (!!profile.country) && (!!profile.firstname) && (!!profile.lastname) && (!!profile.phone_number),
            profile_picture: profile ? !!profile.profile_picture : false,
            security_question: !!user.security_question,
            pin: !!user.pin,
            preference,
        }
        return this.getOnboardingSchemaObject(steps, userOnboardingStatus)
    }

    private getWorkerOnboardingStatus(
        user: Omit<UserEntity, "password">,
        userOnboardingStatus: OnboardingStatusSchema
    ) {

        const profile = user.worker_profile

        const steps: typeof userOnboardingStatus.steps = {
            ...userOnboardingStatus.steps,
            profile: (!!profile) && (!!profile.country) && (!!profile.firstname) && (!!profile.lastname) && (!!profile.phone_number),
            profile_picture: profile ? !!profile.profile_picture : false,
            security_question: !!user.security_question,
            pin: !!user.pin,
            kyc: !!user.kyc,
            skills: profile ? (!!profile.skills) && (profile.skills?.length >=3) && profile.skills.every(skill=>!!skill): false,
        }

        return this.getOnboardingSchemaObject(steps, userOnboardingStatus)

    }
    private getContractorOnboardingStatus(
        user: Omit<UserEntity, "password">,
        userOnboardingStatus: OnboardingStatusSchema
    ) {
        const profile = user.contractor_profile
        const steps: typeof userOnboardingStatus.steps = {
            ...userOnboardingStatus.steps,
            profile:(!!profile) && (!!profile.country) && (!!profile.firstname) && (!!profile.lastname) && (!!profile.phone_number),
            profile_picture: profile ? !!profile.profile_picture : false,
            security_question: !!user.security_question,
            pin: !!user.pin,
            kyc: !!user.kyc,
            license:profile ? !!profile.license : false,
            select_engineering_type:profile ? !!profile.engineering_type :false,
        }

        return this.getOnboardingSchemaObject(steps, userOnboardingStatus)
    }

    private getOnboardingSchemaObject(steps: StepObject, userOnboardingStatus: OnboardingStatusSchema) {

        const completed = Object.keys(steps)
        .filter(item=>userOnboardingStatus.requiredSteps.includes(item as StepKey))
        .every(key => {
            return key && steps[key]
        })

        const completedStep: typeof userOnboardingStatus.completedStep = Object.keys(steps).filter(key => {
            return key && steps[key]
        }) as StepKey[]

        const currentStep = (Object.keys(steps) as StepKey[]).find(key => !steps[key]);


        return {
            ...userOnboardingStatus,
            completed,
            currentStep,
            steps,
            completedStep,
        }
    }
}