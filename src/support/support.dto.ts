import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, Min } from 'class-validator';
import { NewIssueStatus } from 'src/types';

export enum IssueClass {
  ISSUE = 'ISSUE',
  ALL = 'ALL',
  DISPUTE = 'DISPUTE',
}

export class IssuesQueryDto {
  @IsOptional()
  @IsEnum(NewIssueStatus)
  @ApiPropertyOptional({
    example: NewIssueStatus.OPEN,
    enum: NewIssueStatus,
  })
  status?: NewIssueStatus;

  @IsOptional()
  @IsEnum(IssueClass)
  @ApiPropertyOptional({
    example: IssueClass.ISSUE,
    enum: IssueClass,
  })
  type?: IssueClass = IssueClass.ISSUE;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @ApiPropertyOptional({
    example: 1,
    default: 1,
  })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @ApiPropertyOptional({
    example: 10,
    default: 10,
  })
  limit: number = 10;
}
