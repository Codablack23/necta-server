/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */

import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function RequireMilestonesIfMilestonePayment(
  validationOptions?: ValidationOptions,
) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'requireMilestonesIfMilestonePayment',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(_: any, args: ValidationArguments) {
          const obj = args.object as any;
          if (obj.payment_type === 'MILESTONE_PAYMENT') {
            return Array.isArray(obj.milestones) && obj.milestones.length > 0;
          }
          return true; // Skip validation if payment_type is SINGLE_PAYMENT
        },
        defaultMessage(_args: ValidationArguments) {
          return `milestones must be a non-empty array when payment_type is MILESTONE_PAYMENT`;
        },
      },
    });
  };
}
