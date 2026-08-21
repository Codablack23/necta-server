import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
  IsUUID,
} from 'class-validator';
import {
  NotificationChannel,
  NotificationSettingCode,
} from 'src/providers/notification.provider';
import { Type } from 'class-transformer';

import { NotificationScope } from 'src/entities/user-notification.entity';

export class CreateUserNotificationDto {
  @ApiProperty({
    enum: NotificationScope,
    example: NotificationScope.JOB_OFFER,
  })
  @IsEnum(NotificationScope)
  scope: NotificationScope;

  @ApiPropertyOptional({
    description: 'ID of the resource related to the notification',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsOptional()
  @IsUUID()
  resource_id?: string;

  @ApiProperty({
    example: 'Job Offer Accepted',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    example: 'Your job offer has been accepted.',
  })
  @IsString()
  @IsNotEmpty()
  message: string;
}

export class DisabledNotificationDto {
  @ApiProperty({
    enum: NotificationSettingCode,
    example: NotificationSettingCode.JOB_REJECTION,
  })
  @IsEnum(NotificationSettingCode)
  code: NotificationSettingCode;

  @ApiProperty({
    enum: NotificationChannel,
    example: NotificationChannel.EMAIL,
  })
  @IsEnum(NotificationChannel)
  channel: NotificationChannel;
}

export class UpdateNotificationSettingsDto {
  @ApiProperty({
    type: [DisabledNotificationDto],
    example: [
      {
        code: NotificationSettingCode.JOB_REJECTION,
        channel: NotificationChannel.EMAIL,
      },
      {
        code: NotificationSettingCode.NEW_MESSAGE,
        channel: NotificationChannel.PUSH,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DisabledNotificationDto)
  disabled_notifications: DisabledNotificationDto[];
}
