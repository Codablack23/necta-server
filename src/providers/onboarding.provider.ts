/* eslint-disable prettier/prettier */

import { Injectable } from '@nestjs/common';
import { ServiceProviderType } from 'src/entities/service_providers.entity';
import { UserEntity } from 'src/entities/user.entity';
import {
  defaultOnboardingStatus,
  onboardingStatus,
  OnboardingStatusSchema,
  StepKey,
  StepObject,
} from 'src/schemas/onboarding.schema';
import { AccountType } from 'src/types/accounts.type';

@Injectable()
export class OnboardingProvider {
  getOnboardingStatus(user: Omit<UserEntity, 'password'>) {
    if (!user.account_type) return defaultOnboardingStatus;

    const userOnboardingStatus = onboardingStatus[user.account_type];

    if (userOnboardingStatus?.accountType === AccountType.CLIENT) {
      return this.getClientOnboardingStatus(user, userOnboardingStatus);
    }
    if (userOnboardingStatus?.accountType === AccountType.SERVICE_PROVIDER) {
      return this.getWorkerOnboardingStatus(user, userOnboardingStatus);
    }
  }

  private getClientOnboardingStatus(
    user: Omit<UserEntity, 'password'>,
    userOnboardingStatus: OnboardingStatusSchema,
  ) {
    const profile = user;

    const preference =
      profile?.worker_preference?.length > 0 &&
      profile?.contractor_preference?.length > 0;

    const steps: typeof userOnboardingStatus.steps = {
      ...userOnboardingStatus.steps,
      profile:
        !!profile &&
        !!profile.country &&
        !!profile.firstname &&
        !!profile.lastname &&
        !!profile.phone_number,
      profile_picture: profile ? !!profile.avatar : false,
      security_question: !!user.security_question,
      pin: !!user.pin,
      preference,
    };
    return this.getOnboardingSchemaObject(steps, userOnboardingStatus);
  }

  private getWorkerOnboardingStatus(
    user: Omit<UserEntity, 'password'>,
    userOnboardingStatus: OnboardingStatusSchema,
  ) {
    const profile = user;
    const serviceProvider = profile.service_provider;

    const isProfessional =
      serviceProvider?.type === ServiceProviderType.PROFESSIONAL;

    const isWorker = serviceProvider?.type === ServiceProviderType.WORKER;

    const hasProfile =
      !!profile.country &&
      !!profile.firstname &&
      !!profile.lastname &&
      !!profile.phone_number;

    const hasSkills =
      !!serviceProvider?.skills &&
      serviceProvider.skills.length >= 3 &&
      serviceProvider.skills.every(Boolean);

    const steps: typeof userOnboardingStatus.steps = {
      ...userOnboardingStatus.steps,

      profile: hasProfile,

      profile_picture: !!profile.avatar,

      security_question: !!user.security_question,

      pin: !!user.pin,

      service_provider_type: !!serviceProvider?.type,

      kyc: !!user.kyc,

      ...(isProfessional && {
        select_engineering_type: !!serviceProvider?.expertise,
        skills:true
      }),

      ...(isWorker && {
        skills: hasSkills,
        select_engineering_type:true
      }),
    };

    return this.getOnboardingSchemaObject(
      steps,
      userOnboardingStatus,
      serviceProvider?.type,
    );
  }

  private getOnboardingSchemaObject(
    steps: StepObject,
    userOnboardingStatus: OnboardingStatusSchema,
    providerType?: ServiceProviderType,
  ) {
    const requiredSteps = userOnboardingStatus.requiredSteps;

    if (providerType === ServiceProviderType.PROFESSIONAL) {
      requiredSteps.push('select_engineering_type');
    }

    if (providerType === ServiceProviderType.WORKER) {
      requiredSteps.push('skills');
    }

    const completed = requiredSteps.every((step) => steps[step]);

    const completedStep = requiredSteps.filter(
      (step) => steps[step],
    ) as StepKey[];

    const currentStep = requiredSteps.find((step) => !steps[step]);

    return {
      ...userOnboardingStatus,
      completed,
      currentStep,
      steps,
      completedStep,
    };
  }
}
