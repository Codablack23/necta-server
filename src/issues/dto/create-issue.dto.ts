import {
  IsEnum,
  IsOptional,
  IsString,
  IsArray,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IssueType } from 'src/entities/issues.entity';
import { AttachmentType } from 'src/types/conversation.type';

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

export class CreateIssueDto {
  @ApiProperty({ enum: IssueType, description: 'Type of the issue' })
  @IsEnum(IssueType, { message: 'Invalid issue type' })
  type: IssueType;

  @ApiProperty({ description: 'Description of the issue' })
  @IsString({ message: 'Description must be a string' })
  description: string;

  @ApiPropertyOptional({
    type: [AttachmentDto],
    description: 'Optional list of attachments for the issue',
  })
  @IsOptional()
  @IsArray({ message: 'Attachments must be an array' })
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  attachments?: AttachmentDto[];
}
