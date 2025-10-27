/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { ConversationEntity } from './conversations.entity';
import { MessageType } from 'src/types';
import { MessageAttachmentEntity } from './attachments.entity';
import { MessageVoiceNoteEntity } from './voice_notes.entity';
import { CallAttemptEntity } from './call_attempt.entity';

@Entity({ name: 'messages' })
export class MessageEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'longtext',
    charset: 'utf8mb4',
    collation: 'utf8mb4_unicode_ci',
  })
  message: string;

  @Column('boolean', { default: false })
  is_read: boolean;

  @ManyToOne(() => ConversationEntity, (conversation) => conversation.messages)
  @JoinColumn()
  conversation: ConversationEntity;

  @Column({ type: 'enum', enum: MessageType, default: MessageType.TEXT })
  type: MessageType;

  @ManyToOne(() => MessageEntity, (message) => message.replies)
  reply_to: MessageEntity;

  @OneToMany(() => MessageEntity, (message) => message.reply_to)
  replies: MessageEntity[];

  @OneToMany(() => MessageAttachmentEntity, (attachment) => attachment.message)
  attachments: MessageAttachmentEntity[];

  @ManyToOne(() => UserEntity, (user) => user.sent_messages)
  @JoinColumn()
  sender: UserEntity;

  @ManyToOne(() => UserEntity, (user) => user.received_messages)
  @JoinColumn()
  receiver: UserEntity;

  @OneToOne(() => MessageVoiceNoteEntity, (voiceNote) => voiceNote.message, {
    nullable: true,
  })
  @JoinColumn()
  voice_note?: MessageVoiceNoteEntity;

  @OneToOne(() => CallAttemptEntity, (call) => call.message, { nullable: true })
  @JoinColumn()
  call_attempt?: CallAttemptEntity;

  @CreateDateColumn()
  created_at: string;

  @DeleteDateColumn()
  deleted_at: string;

  @UpdateDateColumn()
  updated_at: string;
}
