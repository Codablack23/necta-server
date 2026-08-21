/* eslint-disable prettier/prettier */
import { PartialType,ApiProperty } from '@nestjs/swagger';
import { CreateJobOfferDto } from './create-job-offer.dto';
import { IsOptional, IsString,IsNumber, Min, Max, MinLength  } from 'class-validator';



export class UpdateJobOfferDto extends PartialType(CreateJobOfferDto) {}

export class ReviewJobDto {
  @ApiProperty({
    description: 'Numeric rating for the completed job (1–5)',
    example: 5,
    minimum: 1,
    maximum: 5,
  })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({
    description: 'Optional comment or feedback about the job',
    example: 'Very professional and delivered before the deadline.',
    required: false,
  })
  @IsOptional()
  @IsString()
  comment?: string;
}

export class JobTerminationDto {

  @ApiProperty({
    description: 'Termination Reason',
    example: 'Termination Reason',
    required: false,
  })
  @IsString()
  @MinLength(10,{message:"Please provide atleast 10 characters for reasons of termination"})
  reason: string;
}
