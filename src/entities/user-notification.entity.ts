/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { UserEntity } from "./user.entity";

export enum NotificationScope {
  JOB_POSTING = "JOB_POSTING",
  JOB_OFFER = "JOB_OFFER",
  MESSAGE = "MESSAGE",
  TRANSACTION = "TRANSACTION",
  EARNINGS = "EARNINGS",
  SYSTEM = "SYSTEM",
  PROFILE = "PROFILE",
}

@Entity("user_notifications")
export class UserNotificationEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ default: false })
  is_read: boolean;

  @Column({
    type: "enum",
    enum: NotificationScope,
  })
  scope: NotificationScope;

  @Column({ nullable: true })
  resource_id?: string;

  @Column()
  title: string;

  @Column("text")
  message: string;

  @Index()
  @ManyToOne(() => UserEntity, (user) => user.notifications, {
    onDelete: "CASCADE",
  })
  receiver: UserEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;
}