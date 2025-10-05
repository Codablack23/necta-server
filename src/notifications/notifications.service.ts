import { DisabledNotificationEntity } from './../entities/disabled_notification.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserNotificationEntity } from 'src/entities/user-notification.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { Repository } from 'typeorm';
import { UpdateNotificationSettingsDto } from './dto';
import {
  NOTIFICATION_SETTINGS,
  NotificationChannel,
  NotificationSettingCode,
} from 'src/providers/notification.provider';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(UserNotificationEntity)
    private notificationRepo: Repository<UserNotificationEntity>,
    @InjectRepository(DisabledNotificationEntity)
    private disabledNotificationRepo: Repository<DisabledNotificationEntity>,
  ) {}

  async getNotifications(userId: string) {
    const notifications = await this.notificationRepo.find({
      where: {
        receiver: {
          id: userId,
        },
      },
      order: { created_at: 'DESC' },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Notifications retrieved successfully',
      data: { notifications },
    });
  }

  async getNotificationSettings(userId: string) {
    // Fetch disabled notifications for the user
    const disabledNotifications = await this.disabledNotificationRepo.find({
      where: {
        user: {
          id: userId,
        },
      },
    });

    const disabledNotificationCodes = disabledNotifications.map(
      (item) => item.code,
    );

    // Initialize the response structure
    const notification_settings: {
      [key in NotificationChannel]: NotificationSettingCode[];
    } = {
      email: [],
      push: [],
    };

    // Loop through channels and add matching codes
    const channels = Object.keys(
      NOTIFICATION_SETTINGS,
    ) as NotificationChannel[];

    channels.forEach((channel) => {
      const codes = Object.keys(
        NOTIFICATION_SETTINGS[channel],
      ) as NotificationSettingCode[];

      codes.forEach((code) => {
        if (disabledNotificationCodes.includes(code)) {
          notification_settings[channel].push(code);
        }
      });
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Notification settings retrieved successfully',
      data: {
        notification_settings,
      },
    });
  }

  async updateNotificationSettings(
    userId: string,
    dto: UpdateNotificationSettingsDto,
  ) {
    // First, remove any existing disabled settings for this user + channel
    await this.disabledNotificationRepo.delete({
      user: { id: userId },
      channel: dto.channel,
    });

    // Now, insert the new disabled codes for that channel
    if (dto.disabled && dto.disabled.length > 0) {
      const entities = dto.disabled.map((code) =>
        this.disabledNotificationRepo.create({
          user: { id: userId },
          channel: dto.channel,
          code,
        }),
      );

      await this.disabledNotificationRepo.save(entities);
    }

    return ResponseProvider.getSuccessResponse({
      message: `Notification settings updated successfully for channel "${dto.channel}"`,
      data: {
        channel: dto.channel,
        disabled: dto.disabled ?? [],
      },
    });
  }

  // Mark all notifications as read
  async readAllNotifications(userId: string) {
    const result = await this.notificationRepo
      .createQueryBuilder()
      .update(UserNotificationEntity)
      .set({ is_read: true })
      .where('receiverId = :userId', { userId })
      .execute();

    return ResponseProvider.getSuccessResponse({
      message: `${result.affected} notifications marked as read`,
      data: { count: result.affected },
    });
  }

  // Delete all notifications for user
  async deleteAll(userId: string) {
    const result = await this.notificationRepo
      .createQueryBuilder()
      .delete()
      .from(UserNotificationEntity)
      .where('receiverId = :userId', { userId })
      .execute();

    return ResponseProvider.getSuccessResponse({
      message: `${result.affected} notifications deleted`,
      data: { count: result.affected },
    });
  }

  async readNotification(userId: string, id: string) {
    const notification = await this.notificationRepo.findOne({
      where: {
        id,
        receiver: {
          id: userId,
        },
      },
    });
    if (!notification) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: "Notification doesn't exist",
        }),
      );
    }
    notification.is_read = true;
    await this.notificationRepo.save(notification);

    return ResponseProvider.getSuccessResponse({
      message: 'Notification marked as read successfully',
      data: { notification_id: id },
    });
  }

  async deleteNotification(userId: string, id: string) {
    const result = await this.notificationRepo.delete({
      id,
      receiver: {
        id: userId,
      },
    });

    if (result.affected === 0) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: "Notification doesn't exist",
        }),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Notification deleted successfully',
      data: { notification_id: id },
    });
  }
}
