/* eslint-disable prettier/prettier */

import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { JobOfferPaymentType } from 'src/types';
import { RequireMilestonesIfMilestonePayment } from '../validators/milestone.validator';

export class MilestoneDto {
  @ApiProperty({ example: 1500, description: 'Budget allocated for this milestone' })
  @IsNotEmpty()
  @IsNumber()
  budget: number;

  @ApiProperty({ example: '2025-07-15', description: 'Start date for the milestone (ISO string)' })
  @IsNotEmpty()
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2025-07-20', description: 'End date for the milestone (ISO string)' })
  @IsNotEmpty()
  @IsDateString()
  end_date: string;

  @ApiProperty({ example: 'Design the landing page', description: 'Milestone task description' })
  @IsNotEmpty()
  @IsString()
  description: string;
}

class ProjectFileDto {
  @ApiProperty({ example: 'https://example.com/files/design.pdf', description: 'URL of the file' })
  @IsNotEmpty()
  @IsString()
  file_url: string;

  @ApiProperty({ example: 'design.pdf', description: 'Name of the file' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ example: 204800, description: 'Size of the file in bytes' })
  @IsNotEmpty()
  @IsNumber()
  size: number;
}

export class CreateJobOfferDto {
  @ApiProperty({ example: 5000, description: 'Total project budget' })
  @IsNotEmpty()
  @IsNumber()
  project_budget: number;

  @ApiProperty({ example: 'Build a Company Website', description: 'Title of the job or project' })
  @IsNotEmpty()
  @IsString()
  project_title: string;

  @ApiProperty({
    example: 'We need a full-stack developer to build our company website...',
    description: 'Detailed description of the project requirements',
  })
  @IsNotEmpty()
  @IsString()
  project_description: string;

  @ApiProperty({
    example: '8c1ab83e-46b2-489f-bf28-7a45244fc1a1',
    description: 'ID of the service provider receiving this offer',
  })
  @IsNotEmpty()
  @IsString()
  service_provider_id: string;

  @ApiProperty({
    example: 'Lagos, Nigeria',
    description: 'Location where the project is expected to take place',
  })
  @IsNotEmpty()
  @IsString()
  project_location: string;

  @ApiProperty({
    description: 'Array of attached project files',
    type: [ProjectFileDto],
  })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProjectFileDto)
  project_files: ProjectFileDto[];

  @ApiProperty({
    example: '2025-07-10',
    description: 'Expected project start date (ISO string)',
  })
  @IsNotEmpty()
  @IsDateString()
  start_date: string;

  @ApiProperty({
    example: '2025-08-10',
    description: 'Expected project end date (ISO string)',
  })
  @IsNotEmpty()
  @IsDateString()
  end_date: string;

  @ApiProperty({
    enum: JobOfferPaymentType,
    example: JobOfferPaymentType.MILESTONE_PAYMENT,
    description: 'Type of payment: fixed or milestone',
  })
  @IsNotEmpty()
  @IsEnum(JobOfferPaymentType)
  payment_type: JobOfferPaymentType;

  @ApiProperty({
    required: false,
    description: 'List of milestones (required only if payment type is milestone)',
    type: [MilestoneDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MilestoneDto)
  @RequireMilestonesIfMilestonePayment()
  milestones?: MilestoneDto[];
}
