import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserNotificationEntity } from 'src/entities/user-notification.entity';
import { DisabledNotificationEntity } from 'src/entities/disabled_notification.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserNotificationEntity,
      DisabledNotificationEntity,
    ]),
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
