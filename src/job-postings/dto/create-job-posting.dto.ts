// src/job-postings/dto/create-job-posting.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { JobOfferPaymentType, JobPostingStatus } from 'src/types/offers.types';
import { AttachmentType, MilestoneStatus } from 'src/types';

class JobPostingMilestoneDto {
  @ApiProperty({ example: 'uuid' })
  @IsString()
  id: string;

  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(0)
  budget: number;

  @ApiProperty({ example: 'Design homepage UI' })
  @IsString()
  description: string;

  @ApiProperty({ enum: MilestoneStatus })
  @IsEnum(MilestoneStatus)
  status: MilestoneStatus;
}

export class CreateJobPostingDto {
  @ApiProperty({ example: 'Landing Page Redesign' })
  @IsString()
  @IsNotEmpty()
  project_title: string;

  @ApiProperty({ example: 'WORKER' })
  @IsString()
  @IsNotEmpty()
  target: string;

  @ApiPropertyOptional({
    enum: JobPostingStatus,
    default: JobPostingStatus.OPEN,
  })
  @IsOptional()
  @IsEnum(JobPostingStatus)
  status?: JobPostingStatus;

  @ApiProperty({ enum: JobOfferPaymentType })
  @IsEnum(JobOfferPaymentType)
  payment_type: JobOfferPaymentType;

  @ApiProperty({ example: 'Detailed project description...' })
  @IsString()
  @IsNotEmpty()
  project_description: string;

  @ApiPropertyOptional({ example: 'Figma, React, Tailwind' })
  @IsOptional()
  @IsString()
  skills?: string;

  @ApiProperty({ example: 'Remote' })
  @IsString()
  project_location: string;

  @ApiProperty({ example: 150000 })
  @IsNumber()
  @Min(0)
  project_budget: number;

  @ApiProperty({ example: '2026-01-20' })
  @IsDateString()
  start_date: string;

  @ApiProperty({ example: '2026-03-20' })
  @IsDateString()
  end_date: string;

  @ApiPropertyOptional({
    type: [Object],
    example: [{ name: 'wireframe.pdf', url: 'https://...' }],
  })
  @IsOptional()
  @IsArray()
  project_files?: Record<string, any>[];

  @ApiPropertyOptional({ type: [JobPostingMilestoneDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => JobPostingMilestoneDto)
  milestones?: JobPostingMilestoneDto[];
}

export class AttachmentDto {
  @ApiProperty({ enum: AttachmentType, description: 'Type of attachment' })
  @IsEnum(AttachmentType, { message: 'Invalid attachment type' })
  attachment_type: AttachmentType;

  @ApiProperty({ description: 'Name of the file' })
  @IsString()
  file_name: string;

  @ApiProperty({ description: 'MIME type of the file' })
  @IsString()
  file_type: string;

  @ApiProperty({ description: 'URL to access the file' })
  @IsString()
  file_url: string;

  @ApiProperty({ description: 'Size of the file in bytes' })
  @IsNumber()
  file_size: number;
}
// ---------------------------------------------
// Application DTO
// src/job-postings/dto/apply-job-posting.dto.ts
export class ApplyJobPostingDto {
  @ApiProperty({
    example: 'I have 5 years experience building similar platforms.',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiPropertyOptional({
    type: [AttachmentDto],
    description: 'Optional list of resume for the job application',
  })
  @IsOptional()
  @IsArray({ message: 'Attachments must be an array' })
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}

// ---------------------------------------------
// Accept/Reject DTO
export class AcceptApplicationDto {
  @ApiProperty({ example: 'uuid-of-application' })
  @IsString()
  @IsNotEmpty()
  application_id: string;
}
