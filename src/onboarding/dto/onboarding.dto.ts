/* eslint-disable prettier/prettier */

import { ArrayMinSize, ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsNumber, IsString, Length, ValidateNested } from "class-validator";
import { AccountType } from '../../types/accounts.type';
import { IdType } from "src/types";
import { IsWordArray } from "../validators/validator.word";
import { Type } from "class-transformer";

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
export class LicenseFile {
    @IsNotEmpty({ message: "File name is required" })
    @IsString()
    file_name: string;

    @IsNotEmpty({ message: "File type is required" })
    @IsString()
    file_type: string;

    @IsNotEmpty({ message: "File type is required" })
    @IsString()
    file_url: string;

    @IsNotEmpty({ message: "File size is required" })
    @IsNumber()
    file_size: number;
}
export class AddLicenseDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LicenseFile)
    license_files: LicenseFile[];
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
    @IsNotEmpty({ message: "Please provide your profile picture" })
    profile_picture: string;
}
export class AddSkillsDto {
    @IsNotEmpty({ message: "Please worker skill" })
    @IsArray({ message: "Skills must be an array" })
    @ArrayNotEmpty({ message: "Please provide at least one skill" })
    @ArrayMinSize(3, { message: "Please provide at least 3 skills" })
    @IsString({ each: true, message: "Each skill must be a string" })
    @IsWordArray({ message: 'Each skill must be a valid word' })
    skills: string[];
}
export class CompleteKycDto {
    @IsNotEmpty({ message: "Please provide your id type" })
    @IsEnum(IdType)
    id_type: IdType;

    @IsNotEmpty({ message: "Please provide your ID Number" })
    id_number: string;

    @IsNotEmpty({ message: "Please provide a selfie photo of you holding your ID" })
    id_photo: string;
}

