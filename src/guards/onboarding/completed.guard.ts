/* eslint-disable prettier/prettier */

import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { OnboardingRequest } from 'src/onboarding/onboarding.type';
import { OnboardingProvider } from 'src/providers/onboarding.provider';
import { UserStatus } from 'src/types/accounts.type';


@Injectable()
export class OnboardingCompletedGuard implements CanActivate {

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

        if (user.status !== UserStatus.ONBOARDING || userOnboardingStatus.completed) {
            throw new BadRequestException("You have already completed your onboarding steps you can go to your profile to change your information");
        }

        return true
    }
}
