/* eslint-disable prettier/prettier */

/* eslint-disable prettier/prettier */

import { Injectable, CanActivate, ExecutionContext, BadRequestException, ForbiddenException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { OnboardingRequest } from 'src/onboarding/onboarding.type';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { ResponseProvider } from 'src/providers/response.provider';
import { UtilsProvider } from 'src/providers/utils.provider';
import { AccountType } from 'src/types/accounts.type';

@Injectable()
export class ProfileGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        console.log(user)

        if(user.account_type === AccountType.PENDING){
            throw new ForbiddenException(ResponseProvider.getFailedResponse({
                message:"Please select your account type before proceeding"
            }));
        }

        // if (userOnboardingStatus.completedStep.includes("profile")) {
        //     throw new BadRequestException("You have already completed your profile");
        // }

        return true
    }
}
@Injectable()
export class AccountSelectedGuard implements CanActivate {
    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;

        if(user.account_type === AccountType.PENDING){
            throw new ForbiddenException(ResponseProvider.getFailedResponse({
                message:"Please select your account type before proceeding"
            }));
        }
        return true
    }
}
@Injectable()
export class PinGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        // if (userOnboardingStatus.completedStep.includes("pin")) {
        //     throw new BadRequestException("You have already added your pin, you change your pin on your profile");
        // }
        
        UtilsProvider.getPreviousStepFromOnboarding(
            "pin",
            user.account_type,
            userOnboardingStatus.completedStep
        )

        return true
    }
}
@Injectable()
export class SecurityQuestionGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        // if (userOnboardingStatus.completedStep.includes("security_question")) {
        //     throw new BadRequestException("You have already set your security question.");
        // }

        UtilsProvider.getPreviousStepFromOnboarding(
            "security_question",
            user.account_type,
            userOnboardingStatus.completedStep
        )


        return true
    }
}

@Injectable()
export class ProfilePictureGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        // if (userOnboardingStatus.completedStep.includes("profile_picture")) {
        //     throw new BadRequestException("You have already uploaded a profile picture.");
        // }

        UtilsProvider.getPreviousStepFromOnboarding(
            "profile_picture",
            user.account_type,
            userOnboardingStatus.completedStep
        )


        return true
    }
}
@Injectable()
export class LicenseGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        // if (userOnboardingStatus.completedStep.includes("license")) {
        //     throw new BadRequestException("ou have already submitted your license.");
        // }

        UtilsProvider.getPreviousStepFromOnboarding("license",
            user.account_type,
            userOnboardingStatus.completedStep
        )


        return true
    }
}
@Injectable()
export class KycGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        // if (userOnboardingStatus.completedStep.includes("kyc")) {
        //     throw new BadRequestException("You have already completed your KYC.");
        // }

        UtilsProvider.getPreviousStepFromOnboarding("kyc",
            user.account_type,
            userOnboardingStatus.completedStep
        )


        return true
    }
}

@Injectable()
export class SelectEngineeringTypeGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        // if (userOnboardingStatus.completedStep.includes("select_engineering_type")) {
        //     throw new BadRequestException("You have already selected your engineering type.");
        // }

        return true
    }
}
@Injectable()
export class SelectSkillsGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        // if (userOnboardingStatus.completedStep.includes("skills")) {
        //     throw new BadRequestException("You have already selected your skills");
        // }

        UtilsProvider.getPreviousStepFromOnboarding(
            "skills",
            user.account_type,
            userOnboardingStatus.completedStep
        )


        return true
    }
}

@Injectable()
export class AddClientPreferenceGuard implements CanActivate {

    constructor(private onboardingProvider: OnboardingProvider) { }

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const request = context.switchToHttp().getRequest();
        return this.validateRequest(request);
    }

    validateRequest(request: OnboardingRequest) {
        const user = request.user;
        const userOnboardingStatus = this.onboardingProvider.getOnboardingStatus(user);

        if(userOnboardingStatus.accountType !== AccountType.CLIENT){
            throw new BadRequestException("Sorry only users client accounts can set their preferences");
        }

        // if (userOnboardingStatus.completedStep.includes("preference")) {
        //     throw new BadRequestException("You have already added preference you can change this later on your profile");
        // }

        UtilsProvider.getPreviousStepFromOnboarding(
            "preference",
            user.account_type,
            userOnboardingStatus.completedStep
        )

        return true
    }
}
