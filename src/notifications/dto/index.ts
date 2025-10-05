import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum } from 'class-validator';
import {
  NotificationChannel,
  NotificationSettingCode,
} from 'src/providers/notification.provider';

export class UpdateNotificationSettingsDto {
  @ApiProperty({
    description: 'Channel for which notifications are being updated',
    enum: NotificationChannel,
    example: NotificationChannel.EMAIL,
  })
  @IsEnum(NotificationChannel)
  channel: NotificationChannel;

  @ApiProperty({
    description:
      'List of notification codes the user wants to disable. All others remain enabled by default.',
    isArray: true,
    enum: NotificationSettingCode,
    example: [
      NotificationSettingCode.JOB_REJECTION,
      NotificationSettingCode.NEWSLETTER,
    ],
  })
  @IsArray()
  @IsEnum(NotificationSettingCode, { each: true })
  disabled: NotificationSettingCode[];
}
