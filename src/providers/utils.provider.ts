/* eslint-disable prettier/prettier */

import { BadRequestException, ForbiddenException } from "@nestjs/common"
import { getOrderedOnboardingSteps, StepKey } from "src/schemas/onboarding.schema"
import { AccountType } from "src/types/accounts.type"
import { ResponseProvider } from "./response.provider"

export class UtilsProvider {

    static removePasswordFromUserObject<T extends Record<string, any>>(object: T) {
        return Object.keys(object).reduce((acc, key) => {
            if (key !== "password") {
                acc[key as Exclude<keyof T, "password">] = object[key]
            }
            return acc
        }, {} as Omit<T, "password">)
    }

    static getPreviousStepFromOnboarding(step: StepKey, accountType: AccountType, completedStep: StepKey[]) {
        const orderedSteps = getOrderedOnboardingSteps(accountType)

        const currentStepIndex = orderedSteps.indexOf(step)

        if(currentStepIndex === -1) throw new BadRequestException("This onboarding step does not exist");

        const previousSteps = orderedSteps.slice(0, currentStepIndex)

        const isPreviousStepCompleted = previousSteps.every(step => completedStep.includes(step as StepKey))

        if (!isPreviousStepCompleted) {
            throw new ForbiddenException(ResponseProvider.getFailedResponse({
                message: `Please complete  ${previousSteps.join(",")} onboarding steps before moving forward`,
            }));
        }
    }

}