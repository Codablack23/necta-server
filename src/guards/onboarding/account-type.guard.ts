/* eslint-disable prettier/prettier */

import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { OnboardingRequest } from 'src/onboarding/onboarding.type';
import { AccountType } from 'src/types/accounts.type';


@Injectable()
export class AccountTypeGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    return this.validateRequest(request);
  }

  validateRequest(request:OnboardingRequest){
    const user = request.user;

    console.log(user);

    // if(user.account_type !== AccountType.PENDING){
    //     throw new BadRequestException("You have already selected your account type");
    // }
    return true
  }
}
