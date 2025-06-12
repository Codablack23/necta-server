/* eslint-disable prettier/prettier */

import { ArrayMinSize, ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsString, IsUrl, Length } from "class-validator";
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
export class AddClientPreferenceDto {
  @IsArray({ message: "Worker preference must be an array" })
  @ArrayNotEmpty({ message: "Please provide at least one worker preference" })
  @ArrayMinSize(3, { message: "Please provide at least 3 worker preferences" })
  @IsString({ each: true, message: "Each worker preference must be a string" })
  worker_preference: string[];

  @IsArray({ message: "Contractor preference must be an array" })
  @ArrayNotEmpty({ message: "Please provide at least one contractor preference" })
  @ArrayMinSize(3, { message: "Please provide at least 3 contractor preferences" })
  @IsString({ each: true, message: "Each contractor preference must be a string" })
  contractor_preference: string[];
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
    @IsNotEmpty({ message: "Please worker skill"})
    @IsArray({})
    skills: string[];
}
export class CompleteKycDto {
    @IsNotEmpty({ message: "Please provide your id type" })
    id_type: string;

    @IsNotEmpty({ message: "Please provide your Id Number type" })
    id_number: string;
}

