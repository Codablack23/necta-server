/* eslint-disable prettier/prettier */

import {
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsString,
  IsUUID,
  Length,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { AccountType } from '../../types/accounts.type';
import { IdType } from 'src/types';
import { IsWordArray } from '../validators/validator.word';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ServiceProviderType } from 'src/entities/service_providers.entity';

export class AddProfileDto {
  @ApiProperty({ description: "User's first name", example: 'John' })
  @IsNotEmpty({ message: 'Please firstname is required' })
  firstname: string;

  @ApiProperty({ description: "User's last name", example: 'Doe' })
  @IsNotEmpty({ message: 'Please lastname is required' })
  lastname: string;

  @ApiProperty({
    description: "User's country of residence",
    example: 'Nigeria',
  })
  @IsNotEmpty({ message: 'Please country is required' })
  country: string;

  @ApiProperty({
    description: "User's phone number",
    example: '+2348012345678',
  })
  @IsNotEmpty({ message: 'Please phone number is required' })
  phone_number: string;
}

export class SelectAccountTypeDto {
  @ApiProperty({
    description: 'Type of account',
    enum: AccountType,
    example: AccountType.CLIENT,
  })
  @IsNotEmpty({ message: 'Please account type is required' })
  @IsEnum(AccountType)
  account_type: AccountType;

  @ApiPropertyOptional({
    description: 'Type of service provider',
    enum: ServiceProviderType,
    example: ServiceProviderType.PROFESSIONAL,
  })
  @ValidateIf((o) => o.account_type === AccountType.SERVICE_PROVIDER)
  @IsNotEmpty({
    message: 'Please service provider type is required',
  })
  @IsEnum(ServiceProviderType)
  service_provider_type?: ServiceProviderType;
}

export class SelectProviderTypeDto {
  @ApiProperty({
    description: 'Type of service provider',
    enum: ServiceProviderType,
    example: ServiceProviderType.PROFESSIONAL,
  })
  @IsNotEmpty({ message: 'Please account type is required' })
  @IsEnum(ServiceProviderType)
  type: ServiceProviderType;
}

export class LicenseFile {
  @ApiProperty({ description: 'File name', example: 'license.pdf' })
  @IsNotEmpty({ message: 'File name is required' })
  @IsString()
  file_name: string;

  @ApiProperty({ description: 'File MIME type', example: 'application/pdf' })
  @IsNotEmpty({ message: 'File type is required' })
  @IsString()
  file_type: string;

  @ApiProperty({
    description: 'File URL',
    example: 'https://example.com/license.pdf',
  })
  @IsNotEmpty({ message: 'File URL is required' })
  @IsString()
  file_url: string;

  @ApiProperty({ description: 'File size in bytes', example: 102400 })
  @IsNotEmpty({ message: 'File size is required' })
  @IsNumber()
  file_size: number;
}

export class AddLicenseDto {
  @ApiProperty({ type: [LicenseFile], description: 'List of license files' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LicenseFile)
  license_files: LicenseFile[];
}

export class AddPinDto {
  @ApiProperty({ description: '4-digit PIN for user', example: '1234' })
  @IsNotEmpty({ message: 'Please provide pin is required' })
  @Length(4, 4, { message: 'Pin should be 4 characters' })
  pin: string;
}

export class AddSecurityDto {
  @ApiProperty({
    description: 'Security question for account recovery',
    example: "What is your pet's name?",
  })
  @IsNotEmpty({ message: 'Please provide your security question' })
  security_question: string;

  @ApiProperty({
    description: 'Answer to the security question',
    example: 'Fluffy',
  })
  @IsNotEmpty({ message: 'Please provide your security question answer' })
  security_question_answer: string;
}

export class AddClientPreferenceDto {
  @ApiProperty({
    description: 'Worker preferences',
    type: [String],
    example: ['Plumbing', 'Electrical', 'Carpentry'],
  })
  @IsArray({ message: 'Worker preference must be an array' })
  @ArrayNotEmpty({ message: 'Please provide at least one worker preference' })
  @ArrayMinSize(3, { message: 'Please provide at least 3 worker preferences' })
  @IsString({ each: true, message: 'Each worker preference must be a string' })
  worker_preference: string[];

  @ApiProperty({
    description: 'Contractor preferences',
    type: [String],
    example: ['Contractor A', 'Contractor B', 'Contractor C'],
  })
  @IsArray({ message: 'Contractor preference must be an array' })
  @ArrayNotEmpty({
    message: 'Please provide at least one contractor preference',
  })
  @ArrayMinSize(3, {
    message: 'Please provide at least 3 contractor preferences',
  })
  @IsString({
    each: true,
    message: 'Each contractor preference must be a string',
  })
  contractor_preference: string[];
}

export class AddEngineeringTypeDto {
  @ApiProperty({
    description: "User's expertise",
    example: 'Social Media Marketing',
  })
  @IsNotEmpty({ message: 'Please provide your expertise' })
  expertise: string;
}

export class AddProfilePictureDto {
  @ApiProperty({
    description: "URL of the user's profile picture",
    example: 'https://example.com/profile.jpg',
  })
  @IsNotEmpty({ message: 'Please provide your profile picture' })
  profile_picture: string;
}

export class AddSkillsDto {
  @ApiProperty({
    description: 'List of worker skills',
    type: [String],
    example: ['Plumbing', 'Carpentry', 'Wiring'],
  })
  @IsNotEmpty({ message: 'Please worker skill' })
  @IsArray({ message: 'Skills must be an array' })
  @ArrayNotEmpty({ message: 'Please provide at least one skill' })
  @ArrayMinSize(3, { message: 'Please provide at least 3 skills' })
  @IsString({ each: true, message: 'Each skill must be a string' })
  @IsWordArray({ message: 'Each skill must be a valid word' })
  skills: string[];
}

export class CompleteKycDto {
  @ApiProperty({
    description: 'Type of identification',
    enum: IdType,
    example: IdType.NIN,
  })
  @IsNotEmpty({ message: 'Please provide your id type' })
  @IsEnum(IdType)
  id_type: IdType;

  @ApiProperty({ description: 'Identification number', example: 'A1234567890' })
  @IsNotEmpty({ message: 'Please provide your ID Number' })
  id_number: string;

  @ApiProperty({
    description: 'Selfie holding ID',
    example: 'https://example.com/selfie.jpg',
  })
  @IsNotEmpty({
    message: 'Please provide a selfie photo of you holding your ID',
  })
  id_photo: string;
}

export class AddBvnDto {
  @ApiProperty({
    description: 'Bank Verification Number (BVN)',
    example: '12345678901',
  })
  @IsNotEmpty({ message: 'Please provide your BVN' })
  @IsNumberString({}, { message: 'BVN must contain only numbers' })
  @Length(11, 11, { message: 'BVN must be exactly 11 digits' })
  bvn: string;
}

export class SwitchStatusQuery {
  @ApiProperty({
    description: 'Account Type to Switch To',
    enum: IdType,
    example: IdType.NIN,
  })
  @IsNotEmpty({ message: 'Please provide your account type' })
  @IsEnum(AccountType)
  account_type: AccountType;
}

export class AddServiceAccount {
  @ApiProperty({
    description: 'Service provider type to switch to',
    enum: ServiceProviderType,
    example: ServiceProviderType.WORKER,
  })
  @IsNotEmpty({
    message: 'Please provide your service provider type',
  })
  @IsEnum(ServiceProviderType, {
    message: 'Invalid service provider type',
  })
  service_provider_type: ServiceProviderType;

  // =========================
  // WORKER: skills
  // =========================

  @ApiPropertyOptional({
    description: 'List of worker skills',
    type: [String],
    example: ['Plumbing', 'Carpentry', 'Wiring'],
  })
  @ValidateIf(
    (obj) =>
      obj.service_provider_type === ServiceProviderType.WORKER,
  )
  @IsArray({
    message: 'Skills must be an array',
  })
  @ArrayNotEmpty({
    message: 'Please provide at least one skill',
  })
  @ArrayMinSize(3, {
    message: 'Please provide at least 3 skills',
  })
  @IsString({
    each: true,
    message: 'Each skill must be a string',
  })
  skills?: string[];

  // =========================
  // PROFESSIONAL: expertise
  // =========================

  @ApiPropertyOptional({
    description: "User's area of expertise",
    example: 'Software Engineering',
  })
  @ValidateIf(
    (obj) =>
      obj.service_provider_type ===
      ServiceProviderType.PROFESSIONAL,
  )
  @IsNotEmpty({
    message: 'Please provide your expertise',
  })
  @IsString({
    message: 'Expertise must be a string',
  })
  expertise?: string;
}

export class SaveSellerDto {
  @ApiProperty({
    description: 'UUID of the seller',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsUUID()
  seller_id: string;
}
