/* eslint-disable prettier/prettier */
import { AccountType } from 'src/types/accounts.type';

export type StepKey =
  | 'select_account_type'
  | 'profile'
  | 'pin'
  | 'security_question'
  | 'profile_picture'
  | 'license'
  | 'skills'
  | 'kyc'
  | 'select_engineering_type'
  | 'preference'
  | 'service_provider_type';

export interface StepObject {
  select_account_type: boolean;
  preference?: boolean;
  profile: boolean;
  pin: boolean;
  security_question: boolean;
  profile_picture: boolean;
  license?: boolean;
  skills?: boolean;
  kyc?: boolean;
  select_engineering_type?: boolean;
  service_provider_type?: boolean;
}

export interface OnboardingStatusSchema {
  completed: boolean;
  currentStep: StepKey;
  completedStep: StepKey[];
  requiredSteps: StepKey[];
  steps: StepObject;
  accountType: AccountType; // or your AccountType enum
}

interface OnboardingStatus {
  [key: string]: OnboardingStatusSchema;
}

export const defaultOnboardingStatus:OnboardingStatusSchema = {

    completed: false,
    requiredSteps: [
      'select_account_type',
      'security_question',
      'pin',
      'profile',
    ],
    currentStep: 'select_account_type',
    completedStep: ['select_account_type'],
    steps: {
      select_account_type: true,
      profile: false,
      pin: false,
      security_question: false,
      profile_picture: false,
      preference: false,
    },
    accountType: AccountType.CLIENT,
  }

export const onboardingStatus: OnboardingStatus = {
  [AccountType.CLIENT]: {
    completed: false,
     requiredSteps: [
      'select_account_type',
      'security_question',
      'pin',
      'profile',
    ],
    currentStep: 'select_account_type',
    completedStep: ['select_account_type'],
    steps: {
      select_account_type: true,
      profile: false,
      pin: false,
      security_question: false,
      profile_picture: false,
      preference: false,
    },
    accountType: AccountType.CLIENT,
  },
  [AccountType.SERVICE_PROVIDER]: {
    completed: false,
    currentStep: 'select_account_type',
    completedStep: ['select_account_type'],
     requiredSteps: [
      'select_account_type',
      'service_provider_type',
      'security_question',
      'pin',
      'profile',
    ],
    steps: {
      select_account_type: true,
      select_engineering_type: false,
      profile: false,
      pin: false,
      security_question: false,
      profile_picture: false,
      license: false,
      service_provider_type:false,
      kyc: false,
    },
    accountType: AccountType.SERVICE_PROVIDER,
  },
};

const BASE_ONBOARDING_STEPS = [
  'profile',
  'pin',
  'security_question',
  'profile_picture',
  'preference',
];

interface OrdererdOnboardingSteps {
  [key: string]: string[];
}

export const ordererdOnboardingSteps: OrdererdOnboardingSteps = {
  [AccountType.CLIENT]: BASE_ONBOARDING_STEPS,
  [AccountType.SERVICE_PROVIDER]: ['skills', ...BASE_ONBOARDING_STEPS, 'kyc'],
};

export const getOrderedOnboardingSteps = (accountType: AccountType) => {
  const steps = ordererdOnboardingSteps[accountType];
  if (steps) return steps;
  return [];
};
