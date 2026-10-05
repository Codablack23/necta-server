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
import { AttachmentType } from 'src/types';
import {
  JobLocationDto,
  MilestoneDto,
  ProjectFileDto,
} from 'src/job-offers/dto/create-job-offer.dto';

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

  @ApiPropertyOptional({
    example: ['Figma', 'React', 'Tailwind'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @ApiProperty({ example: 'Remote' })
  @IsString()
  project_location: string;

  @ApiProperty({
    type: JobLocationDto,
    description: 'Google Maps details for the project location',
  })
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => JobLocationDto)
  location: JobLocationDto;

  @ApiProperty({ example: 150000 })
  @IsNumber()
  @Min(0)
  project_budget: number;

  @ApiProperty({ example: 5000, description: 'Total Service Fee' })
  @IsNotEmpty()
  @IsNumber()
  service_fee: number;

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
  @ApiProperty({
    description: 'Array of attached project files',
    type: [ProjectFileDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProjectFileDto)
  project_files: ProjectFileDto[];

  @ApiPropertyOptional({ type: [MilestoneDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MilestoneDto)
  milestones?: MilestoneDto[];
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
    description:
      'Optional list of resume or attachments for the job application',
  })
  @IsOptional()
  @IsArray({ message: 'Attachments must be an array' })
  @ValidateNested({ each: true })
  @Type(() => ProjectFileDto)
  resumes?: ProjectFileDto[];
}

// ---------------------------------------------
// Accept/Reject DTO
export class AcceptApplicationDto {
  @ApiProperty({ example: 'uuid-of-application' })
  @IsString()
  @IsNotEmpty()
  application_id: string;
}
