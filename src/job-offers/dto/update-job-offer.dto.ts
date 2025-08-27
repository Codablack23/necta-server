/* eslint-disable prettier/prettier */
import { PartialType } from '@nestjs/swagger';
import { CreateJobOfferDto, MilestoneDto } from './create-job-offer.dto';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';



class UpdateMilestongDto extends MilestoneDto{
    @IsOptional()
    @IsNotEmpty()
    @IsString()
    id?:string
}
export class UpdateJobOfferDto extends PartialType(CreateJobOfferDto) {
    milestones?: UpdateMilestongDto[];
}
