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

type KeyPath = string; // e.g., "user.password", "meta.info.secret"

export class Sanitizer {
    /**
     * Deeply removes specified keys from the object.
     * @param obj The object to sanitize
     * @param paths An array of key paths (supports nested keys via dot notation)
     */
    static sanitizeObject<T extends object>(obj: T, paths: KeyPath[]): Partial<T> {
        const result = structuredClone(obj); // deep clone

        for (const path of paths) {
            this.deleteKeyPath(result, path);
        }

        return result;
    }

    private static deleteKeyPath(obj: any, path: string) {
        const keys = path.split(".");
        let current = obj;

        for (let i = 0; i < keys.length - 1; i++) {
            if (typeof current[keys[i]] !== "object" || current[keys[i]] === null) {
                return; // invalid path
            }
            current = current[keys[i]];
        }

        delete current[keys[keys.length - 1]];
    }

    static sanitizeEmptyObjectProp<T extends object>(obj: T): Partial<T> {
        const result = {} as Partial<T>;

        for (const key in obj) {
            if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;

            const value = obj[key];

            const isEmptyObject =
                typeof value === "object" &&
                value !== null &&
                !Array.isArray(value) &&
                Object.keys(value).length === 0;

            if (
                value !== undefined &&
                value !== null &&
                value !== "" &&
                !isEmptyObject
            ) {
                result[key] = value;
            }
        }

        return result;
    }
    /**
     * Sanitize a specific property in an object using a provided serializer function.
     * @param obj The object to sanitize.
     * @param key The key of the property to sanitize.
     * @param serializer A function that transforms the value of the given key.
     * @returns A new object with the sanitized property.
     */
    static async sanitizeProperty<T extends object, K extends keyof T>(
        obj: T,
        key: K,
        serializer: (value: T[K]) => Promise<T[K]>
    ): Promise<Partial<T>> {
        const result = { ...obj };
        if (key in result && typeof serializer === 'function') {
            result[key] = await serializer(result[key]);
        }
        return result;
    }

}

