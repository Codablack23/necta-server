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
import { MessageType, AttachmentType } from 'src/types';

export class AttachmentDto {
  @IsEnum(AttachmentType)
  attachment_type: AttachmentType;

  @IsString()
  file_name: string;

  @IsString()
  file_type: string;

  @IsString()
  file_url: string;

  @IsNumber()
  file_size: number;

  @IsOptional()
  @IsNumber()
  file_duration?: number;
}

export class VoiceNoteDto {
  @IsString()
  file_name: string;

  @IsString()
  file_type: string;

  @IsString()
  file_url: string;

  @IsNumber()
  file_size: number;

  @IsOptional()
  @IsNumber()
  file_duration?: number;
}

export class SendMessageDto {
  @IsEnum(MessageType)
  message_type: MessageType;

  @ValidateIf((o) => o.message_type === MessageType.TEXT)
  @IsString()
  @IsDefined()
  message?: string;

  @ValidateIf((o) => o.message_type === MessageType.ATTACHMENT)
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => AttachmentDto)
  @IsDefined()
  attachments?: AttachmentDto[];

  @ValidateIf((o) => o.message_type === MessageType.VOICE_NOTE)
  @ValidateNested()
  @Type(() => VoiceNoteDto)
  @IsDefined()
  voice_note?: VoiceNoteDto;

  @IsOptional()
  @IsUUID()
  reply_to_message_id?: string;
}
