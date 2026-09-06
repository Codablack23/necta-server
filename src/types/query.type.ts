import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { ServiceProviderType } from 'src/entities/service_providers.entity';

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
  status?: JobOfferQueryStatus;
}

export enum ServiceRating {
  ONE = 1,
  TWO = 2,
  THREE = 3,
  FOUR = 4,
  FIVE = 5,
}

export class ServiceListQuery extends PaginationQuery {
  @ApiPropertyOptional({
    example: 'frontend developer',
    description: 'Search services by keyword',
  })
  @IsOptional()
  @IsString()
  search_query?: string;

  @ApiPropertyOptional({
    enum: ServiceProviderType,
    description: 'Filter services by service provider type',
    example: ServiceProviderType.PROFESSIONAL,
  })
  @IsOptional()
  @IsEnum(ServiceProviderType, {
    message: `service_type can either ${Object.values(ServiceProviderType).join(' or ')}`,
  })
  service_type?: ServiceProviderType;

  @ApiPropertyOptional({
    type: [String],
    example: ['React', 'Node.js', 'TypeScript'],
    description: 'Filter services by tags',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({
    enum: ServiceRating,
    isArray: true,
    example: [4, 5],
    description: 'Filter services by ratings',
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsEnum(ServiceRating, {
    each: true,
    message: `ratings can only contain ${Object.values(ServiceRating).join(', ')}`,
  })
  ratings?: ServiceRating[];
}
