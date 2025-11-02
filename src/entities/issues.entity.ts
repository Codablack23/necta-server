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
import { ConversationEntity } from './conversations.entity';
import { DisputeEntity } from './disputes.entity';
import { UserEntity } from './user.entity';
import { ConversationStatus } from 'src/types';

export enum IssueType {
  PAYMENT_ISSUES = 'PAYMENT_ISSUE',
  VERIFICATION_ISSUE = 'VERIFICATION_ISSUE',
  TECHNICAL_ISSUE = 'TECHNICAL_ISSUE',
  USER_MISCONDUCT_ISSUE = 'USER_MISCONDUCT_ISSUE',
  OTHERS = 'OTHERS',
  JOB_OFFER_DISPUTE = 'JOB_OFFER_DISPUTE',
}

@Entity({ name: 'issues' })
export class IssueEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('datetime')
  resolved_at: Date;

  @Column({ type: 'enum', enum: IssueType })
  type: IssueType;

  @Column('longtext')
  description: string;

  @Column({enum:ConversationStatus,type:"enum",default:ConversationStatus.OPEN})
  status:ConversationStatus

  @OneToMany(() => ConversationEntity, (conversation) => conversation.issue)
  @JoinColumn()
  conversation: ConversationEntity[];

  @OneToOne(() => DisputeEntity, (dispute) => dispute.issue,{nullable:true,onDelete:"SET NULL"})
  @JoinColumn()
  dispute?: DisputeEntity;

  @ManyToOne(() => UserEntity, (user) => user.issues)
  @JoinColumn()
  user: UserEntity;

  @CreateDateColumn()
  created_at: string;

  @DeleteDateColumn()
  deleted_at: string;

  @UpdateDateColumn()
  updated_at: string;
}
