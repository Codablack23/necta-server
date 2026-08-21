import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Request,
  UseGuards,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from 'src/guards/auth/jwt.guard';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthRequest } from 'src/types';
import { UpdateNotificationSettingsDto } from './dto';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('')
  getNotifications(@Request() req: AuthRequest) {
    return this.notificationsService.getNotifications(req.user.id);
  }
  @Get('stats')
  getNotificationStats(@Request() req: AuthRequest) {
    return this.notificationsService.getNotificationStats(req.user.id);
  }
  @Patch('read-all')
  readAllNotifications(@Request() req: AuthRequest) {
    return this.notificationsService.getNotifications(req.user.id);
  }

  @Get('settings')
  getNotificationSettings(@Request() req: AuthRequest) {
    return this.notificationsService.getNotificationSettings(req.user.id);
  }
  @Patch('settings')
  updateNotificationSettings(
    @Request() req: AuthRequest,
    @Body() dto: UpdateNotificationSettingsDto,
  ) {
    return this.notificationsService.updateNotificationSettings(
      req.user.id,
      dto,
    );
  }

  @Delete('')
  deleteAllNotifications(@Request() req: AuthRequest) {
    return this.notificationsService.getNotifications(req.user.id);
  }

  @Patch(':id/read')
  readNotification(
    @Param('id') notificationId: string,
    @Request() req: AuthRequest,
  ) {
    return this.notificationsService.readNotification(
      req.user.id,
      notificationId,
    );
  }

  @Delete(':id')
  deleteNotification(
    @Param('id') notificationId: string,
    @Request() req: AuthRequest,
  ) {
    return this.notificationsService.deleteNotification(
      req.user.id,
      notificationId,
    );
  }
}
