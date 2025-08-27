/* eslint-disable prettier/prettier */
import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function IsWordArray(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'isWordArray',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
            console.log(args)

          if (!Array.isArray(value)) return false;
          const wordRegex = /^[a-zA-Z\- ]{2,}$/;
          return value.every((v) => typeof v === 'string' && wordRegex.test(v));
        },
        defaultMessage(args: ValidationArguments) {
            console.log(args)
          return 'Each skill must be a valid word (only letters, hyphens or spaces)';
        },
      },
    });
  };
}
