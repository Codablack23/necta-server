/* eslint-disable prettier/prettier */

import { IsArray, IsEnum, IsNotEmpty, IsUrl, Length } from "class-validator";
import { AccountType } from '../../types/accounts.type';

export class AddProfileDto {
    @IsNotEmpty({ message: "Please firstname is required" })
    firstname: string;

    @IsNotEmpty({ message: "Please lastname is required" })
    lastname: string;

    @IsNotEmpty({ message: "Please country is required" })
    country: string;

    @IsNotEmpty({ message: "Please phone number is required" })
    phone_number: string;
}
export class SelectAccountTypeDto {
    @IsNotEmpty({ message: "Please account_type is required" })
    @IsEnum(AccountType)
    account_type: AccountType;
}
export class AddPinDto {
    @IsNotEmpty({ message: "Please provide pin is required" })
    @Length(4, 4, { message: "Pin should be 4 characters" })
    pin: string;
}

export class AddSecurityDto {
    @IsNotEmpty({ message: "Please provide your security question" })
    security_question: string;

    @IsNotEmpty({ message: "Please provide your security question answer" })
    security_question_answer: string;
}
export class AddEngineeringTypeDto {
    @IsNotEmpty({ message: "Please provide your engineering type" })
    engineering_type: string;
}
export class AddProfilePictureDto {
    @IsNotEmpty({ message: "Please provide your engineering type" })
    @IsUrl()
    profile_picture: string;
}
export class AddSkillsDto {
    @IsNotEmpty({ message: "Please provide your engineering type" })
    @IsArray({})
    skills: string[];
}
export class CompleteKycDto {
    @IsNotEmpty({ message: "Please provide your id type" })
    idType: string;

    @IsNotEmpty({ message: "Please provide your Id Number type" })
    idNumber: string;
}

