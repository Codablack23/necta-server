import { DisabledNotificationEntity } from './../entities/disabled_notification.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserNotificationEntity } from 'src/entities/user-notification.entity';
import { ResponseProvider } from 'src/providers/response.provider';
import { Repository } from 'typeorm';
import {
  CreateUserNotificationDto,
  UpdateNotificationSettingsDto,
} from './dto';
import { UserEntity } from 'src/entities/user.entity';
import { MailTemplateProvider } from 'src/providers/mailer-template.provider';
import { MailProvider } from 'src/providers/mailer.provider';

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

  async createNotification(user: UserEntity, dto: CreateUserNotificationDto) {
    const newNotification = await this.notificationRepo.save(
      this.notificationRepo.create({
        receiver: user,
        ...dto,
      }),
    );

    const html = MailTemplateProvider.notification({
      firstname: user.firstname,
      title: newNotification.title,
      message: newNotification.message,
    });

    void MailProvider.sendMail({
      to: user.email,
      subject: newNotification.title,
      html,
    });
  }
  async getNotificationStats(userId: string) {
    const total_unread_notifications = await this.notificationRepo.count({
      where: {
        receiver: {
          id: userId,
        },
        is_read: false,
      },
      order: { created_at: 'DESC' },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Notifications stats retrieved successfully',
      data: { total_unread_notifications },
    });
  }

  async getNotificationSettings(userId: string) {
    const disabled_notifications = await this.disabledNotificationRepo.find({
      where: {
        user: {
          id: userId,
        },
      },
      select: {
        code: true,
        channel: true,
      },
    });

    return ResponseProvider.getSuccessResponse({
      message: 'Notification settings retrieved successfully',
      data: {
        disabled_notifications,
      },
    });
  }

  async updateNotificationSettings(
    userId: string,
    dto: UpdateNotificationSettingsDto,
  ) {
    await this.disabledNotificationRepo.delete({
      user: {
        id: userId,
      },
    });

    if (dto.disabled_notifications.length > 0) {
      await this.disabledNotificationRepo.insert(
        dto.disabled_notifications.map(({ code, channel }) => ({
          user: {
            id: userId,
          },
          code,
          channel,
        })),
      );
    }

    return ResponseProvider.getSuccessResponse({
      message: 'Notification settings updated successfully',
      data: {
        disabled_notifications: dto.disabled_notifications,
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
