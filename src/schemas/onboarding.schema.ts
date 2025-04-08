/* eslint-disable prettier/prettier */
import { AccountType } from "src/types/accounts.type";

export type StepKey =
    | "select_account_type"
    | "profile"
    | "pin"
    | "security_question"
    | "profile_picture"
    | "license"
    | "skills"
    | "kyc"
    | "select_engineering_type";

export interface StepObject {
    "select_account_type": boolean,
    "profile": boolean,
    "pin": boolean,
    "security_question": boolean,
    "profile_picture": boolean,
    "license"?: boolean,
    "skills"?: boolean,
    "kyc"?: boolean,
    "select_engineering_type"?: boolean,
}

export interface OnboardingStatusSchema {
    completed: boolean;
    currentStep: StepKey;
    completedStep: StepKey[];
    steps: StepObject;
    accountType: AccountType // or your AccountType enum
}

interface OnboardingStatus {
    [key: string]: OnboardingStatusSchema;
}

export const onboardingStatus: OnboardingStatus = {
    [AccountType.PENDING]: {
        completed: false,
        currentStep: "select_account_type",
        completedStep: [],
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
        currentStep: "select_account_type",
        completedStep: ["select_account_type"],
        steps: {
            select_account_type: true,
            profile: false,
            pin: false,
            security_question: false,
            profile_picture: false,
        },
        accountType: AccountType.CLIENT,
    },
    [AccountType.CONTRACTOR]: {
        completed: false,
        currentStep: "select_account_type",
        completedStep: ["select_account_type"],
        steps: {
            select_account_type: true,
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
        currentStep: "select_account_type",
        completedStep: ["select_account_type"],
        steps: {
            select_account_type: true,
            profile: false,
            pin: false,
            security_question: false,
            profile_picture: false,
            skills: false,
            kyc: false,
        },
        accountType: AccountType.WORKER,
    },
};
