/* eslint-disable prettier/prettier */
import {
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
  IsArray,
  IsNumber,
  ValidateIf,
  ArrayMinSize,
  IsDefined,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MessageType, AttachmentType } from 'src/types';

export class AttachmentDto {
  @ApiProperty({
    enum: AttachmentType,
    example: AttachmentType.IMAGE,
  })
  @IsEnum(AttachmentType)
  type: AttachmentType;

  @ApiProperty({
    example: 'photo.jpg',
  })
  @IsString()
  file_name: string;

  @ApiProperty({
    example: 'image/jpeg',
  })
  @IsString()
  file_type: string;

  @ApiProperty({
    example: 'https://cdn.example.com/uploads/photo.jpg',
  })
  @IsString()
  file_url: string;

  @ApiProperty({
    example: 245678,
    description: 'File size in bytes',
  })
  @IsNumber()
  file_size: number;

  @ApiPropertyOptional({
    example: 120,
    description: 'Duration in seconds (for audio/video)',
  })
  @IsOptional()
  @IsNumber()
  file_duration?: number;
}

export class VoiceNoteDto {
  @ApiProperty({
    example: 'voice-note.m4a',
  })
  @IsString()
  file_name: string;

  @ApiProperty({
    example: 'audio/m4a',
  })
  @IsString()
  file_type: string;

  @ApiProperty({
    example: 'https://cdn.example.com/uploads/voice-note.m4a',
  })
  @IsString()
  file_url: string;

  @ApiProperty({
    example: 875634,
    description: 'File size in bytes',
  })
  @IsNumber()
  file_size: number;

  @ApiPropertyOptional({
    example: 34,
    description: 'Duration in seconds',
  })
  @IsOptional()
  @IsNumber()
  file_duration?: number;
}

export class SendMessageDto {
  @ApiProperty({
    enum: MessageType,
    example: MessageType.TEXT,
  })
  @IsEnum(MessageType)
  message_type: MessageType;

  @ApiPropertyOptional({
    example: 'Hello, how are you?',
    description: 'Required when message_type is TEXT',
  })
  @ValidateIf((o) => o.message_type === MessageType.TEXT)
  @IsString()
  @IsDefined()
  message?: string;

  @ApiPropertyOptional({
    type: [AttachmentDto],
    description: 'Required when message_type is ATTACHMENT',
  })
  @ValidateIf((o) => o.message_type === MessageType.ATTACHMENT)
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  @IsDefined()
  attachments?: AttachmentDto[];

  @ApiPropertyOptional({
    type: VoiceNoteDto,
    description: 'Required when message_type is VOICE_NOTE',
  })
  @ValidateIf((o) => o.message_type === MessageType.VOICE_NOTE)
  @ValidateNested()
  @Type(() => VoiceNoteDto)
  @IsDefined()
  voice_note?: VoiceNoteDto;

  @ApiPropertyOptional({
    example: '0e2b07b5-4fd4-4868-9c2d-daf1af3f53b3',
    description: 'ID of the message being replied to',
  })
  @IsOptional()
  @IsUUID()
  reply_to_message_id?: string;
}