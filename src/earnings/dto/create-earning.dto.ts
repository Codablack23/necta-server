import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EarningSource } from 'src/entities/earnings.entity';

export class GetEarningsDto {
  @ApiPropertyOptional({
    example: 1,
    default: 1,
    minimum: 1,
    description: 'Page number for earnings history.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 20,
    default: 20,
    minimum: 1,
    maximum: 100,
    description: 'Number of earnings to return per page.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    enum: EarningSource,
    example: EarningSource.JOB_OFFER,
    description: 'Filter earnings by their source.',
  })
  @IsOptional()
  @IsEnum(EarningSource)
  source?: EarningSource;
}

export class CreatePayoutDto {
  @ApiProperty({
    example: 50000,
    minimum: 1,
    description:
      'Amount to withdraw from your available earnings balance. The amount is represented in the application currency.',
  })
  @IsNumber()
  @Min(1)
  amount: number;
}

export class CreateEarningDto {
  @IsNumber()
  @Min(1)
  amount: number;

  @IsEnum(EarningSource)
  source: EarningSource;

  @IsUUID()
  source_id: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;
}
