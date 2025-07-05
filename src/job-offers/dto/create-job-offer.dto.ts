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
import { RequireMilestonesIfMilestonePayment } from '../validators/milestone.validator';
import { JobOfferPaymentType } from 'src/types';


class MilestoneDto {
    @IsNotEmpty()
    @IsNumber()
    budget: number;

    @IsNotEmpty()
    @IsDateString()
    start_date: string;

    @IsNotEmpty()
    @IsDateString()
    end_date: string;

    @IsNotEmpty()
    @IsString()
    description: string;
}

class ProjectFileDto {
    @IsNotEmpty()
    @IsString()
    file_url: string;

    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsNumber()
    size: number;
}

export class CreateJobOfferDto {
    @IsNotEmpty()
    @IsNumber()
    project_budget: number;

    @IsNotEmpty()
    @IsString()
    project_title: string;

    @IsNotEmpty()
    @IsString()
    project_description: string;

    @IsNotEmpty()
    @IsString()
    service_provider_id: string;

    @IsNotEmpty()
    @IsString()
    project_location: string;

    @IsNotEmpty()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ProjectFileDto)
    project_files: ProjectFileDto[];

    @IsNotEmpty()
    @IsDateString()
    start_date: string;

    @IsNotEmpty()
    @IsDateString()
    end_date: string;

    @IsNotEmpty()
    @IsEnum(JobOfferPaymentType)
    payment_type: JobOfferPaymentType;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => MilestoneDto)
    @RequireMilestonesIfMilestonePayment()
    milestones?: MilestoneDto[];
}
