import {
  NotificationChannel,
  NotificationSettingCode,
} from 'src/providers/notification.provider';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity({ name: 'disabled_notifications' })
export class DisabledNotificationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: NotificationSettingCode })
  code: NotificationSettingCode;

  @Column({ type: 'enum', enum: NotificationChannel })
  channel: NotificationChannel;

  @ManyToOne(() => UserEntity, (user) => user.disabled_notifications)
  user: UserEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
