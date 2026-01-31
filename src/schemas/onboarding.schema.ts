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
  | 'preference';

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

export const onboardingStatus: OnboardingStatus = {
  [AccountType.PENDING]: {
    completed: false,
    currentStep: 'select_account_type',
    completedStep: [],
    requiredSteps: [
      'select_account_type',
      'security_question',
      'pin',
      'profile',
    ],
    steps: {
      select_account_type: false,
      profile: false,
      pin: false,
      security_question: false,
      profile_picture: false,
    },
    accountType: AccountType.PENDING,
  },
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
  [AccountType.CONTRACTOR]: {
    completed: false,
    currentStep: 'select_account_type',
    completedStep: ['select_account_type'],
     requiredSteps: [
      'select_account_type',
      'security_question',
      'select_engineering_type',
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
      kyc: false,
    },
    accountType: AccountType.CONTRACTOR,
  },
  [AccountType.WORKER]: {
    completed: false,
    currentStep: 'select_account_type',
    completedStep: ['select_account_type'],
    requiredSteps: [
      'select_account_type',
      'security_question',
      'pin',
      "profile",
      'skills',
    ],
    steps: {
      select_account_type: true,
      skills: false,
      profile: false,
      pin: false,
      security_question: false,
      profile_picture: false,
      kyc: false,
    },
    accountType: AccountType.WORKER,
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
  [AccountType.WORKER]: ['skills', ...BASE_ONBOARDING_STEPS, 'kyc'],
  [AccountType.CONTRACTOR]: [
    'select_engineering_type',
    ...BASE_ONBOARDING_STEPS,
    'license',
    'kyc',
  ],
};

export const getOrderedOnboardingSteps = (accountType: AccountType) => {
  const steps = ordererdOnboardingSteps[accountType];
  if (steps) return steps;
  return [];
};
