import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export enum JobOfferQueryStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  DISPUTED = 'DISPUTED',
  ALL = 'ALL',
  COMPLETED = 'COMPLETED',
}

export class PaginationQuery {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsNumber()
  limit?: number;
}

export class JobOfferQuery extends PaginationQuery {
  @ApiPropertyOptional({
    example: 'frontend dev',
    description: 'Search keyword',
  })
  @IsOptional()
  @IsString()
  search_query?: string;

  @ApiPropertyOptional({
    enum: JobOfferQueryStatus,
    description: 'Filter job offers by status',
  })
  @IsOptional()
  @IsEnum(JobOfferQueryStatus)
  status?: JobOfferQueryStatus = JobOfferQueryStatus.PENDING;
}
export class ServiceListQuery extends PaginationQuery {
  @ApiPropertyOptional({
    example: 'frontend dev',
    description: 'Search keyword',
  })
  @IsOptional()
  @IsString()
  search_query?: string;

  @ApiPropertyOptional({
    enum: JobOfferQueryStatus,
    description: 'Filter job offers by status',
  })
  @IsOptional()
  @IsString()
  service_type?: string = '';
}
