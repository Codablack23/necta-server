/* eslint-disable prettier/prettier */
import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  Column,
  ManyToOne,
  Index,
} from 'typeorm';
import { UserEntity } from './user.entity';

export enum SensitiveActionType {
  WITHDRAW = "WITHDRAW",
  MAKE_PAYMENT = "MAKE_PAYMENT",
  CREATE_JOB_OFFER = "CREATE_JOB_OFFER",
  CHANGE_PIN = "CHANGE_PIN",
  CHANGE_PASSWORD = "CHANGE_PASSWORD",
  CHANGE_SECURITY_QUESTION = "CHANGE_SECURITY_QUESTION",
}
export const sensitiveActions = Object.values(SensitiveActionType)

@Entity({ name: 'sensitive_action_tokens' })
export class SensitiveTokenEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, (user) => user.sensitive_action_tokens, { onDelete: "CASCADE" })
  @JoinColumn()
  user: UserEntity;

  @Column("text", { unique: true })
  token: string;

  @Index()
  @Column({ type: "enum", enum: SensitiveActionType })
  action: SensitiveActionType;

  @Index()
  @Column("timestamp")
  expires_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

}
