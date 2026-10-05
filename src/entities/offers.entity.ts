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
import { MilestoneEntity } from './milestones.entity';
import { JobOfferPaymentType, JobOfferStatus } from 'src/types/offers.types';
import { DisputeEntity } from './disputes.entity';
import { amountTransformer, TransactionEntity } from './transactions.entity';
import { ConversationEntity } from './conversations.entity';
import { WorkerReviews } from './reviews.entity';
import { TerminationRequestEntity } from './termination_request.entity';
import { ServiceProviderEntity } from './service_providers.entity';
import { ProjectFileEntity } from './project_files.entity';
import { JobLocationEntity } from './job_location.entity';
import { PaymentEntity } from './payment.entity';
import { JobPostingEntity } from './job_posting.entity';

@Entity({ name: 'job_offers' })
export class JobOffersEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('longtext')
  project_title: string;

  @Column({
    type: 'enum',
    enum: JobOfferStatus,
    default: JobOfferStatus.PENDING,
  })
  status: JobOfferStatus;

  @Column({ type: 'enum', enum: JobOfferPaymentType })
  payment_type: JobOfferPaymentType;

  @OneToMany(() => PaymentEntity, (payment) => payment.job_offer)
  payments: PaymentEntity;

  @Column('longtext')
  project_description: string;

  @Column('longtext')
  project_location: string;

  @Column('bigint', { transformer: amountTransformer })
  project_budget: number;
  
  @Column('bigint', { transformer: amountTransformer })
  service_fee: number;

  @Column('datetime')
  start_date: Date;

  @Column('datetime', { nullable: true })
  accepted_at?: Date;

  @Column('datetime', { nullable: true })
  commenced_at?: Date;

  @Column('datetime', { nullable: true })
  review_at?: Date;

  @Column('datetime', { nullable: true })
  ended_at?: Date;

  @Column('datetime', { nullable: true })
  rejected_at?: Date;

  @Column('datetime', { nullable: true })
  completed_at?: Date;

  @Column('datetime', { nullable: true })
  cancelled_at?: Date;

  @Column('datetime', { nullable: true })
  disputed_at?: Date;

  @Column('datetime')
  end_date: Date;

  /* ---------------- FILES ---------------- */
  @OneToMany(() => ProjectFileEntity, (file) => file.job_offer)
  project_files?: ProjectFileEntity[];

  @OneToMany(() => MilestoneEntity, (milestone) => milestone.job_offer)
  milestones: MilestoneEntity[];

  @OneToMany(() => TransactionEntity, (transaction) => transaction.job_offer)
  transactions: TransactionEntity[];

  @OneToOne(() => JobLocationEntity, (location) => location.job_offer)
  @JoinColumn()
  location: JobLocationEntity;

  @OneToMany(() => DisputeEntity, (dispute) => dispute.job_offer, {
    nullable: true,
  })
  disputes: DisputeEntity[];

  @ManyToOne(() => UserEntity, (user) => user.sent_job_offers)
  @JoinColumn()
  sender: UserEntity;

  @OneToOne(() => ConversationEntity, (conversation) => conversation.job_offer)
  conversation: ConversationEntity;

  @OneToOne(() => WorkerReviews, (review) => review.job_offer, {
    nullable: true,
  })
  review?: WorkerReviews;

  @OneToOne(
    () => TerminationRequestEntity,
    (terminationRequest) => terminationRequest.job_offer,
    { nullable: true },
  )
  termination_request?: TerminationRequestEntity;

  @ManyToOne(
    () => ServiceProviderEntity,
    (serviceProvider) => serviceProvider.job_offers,
  )
  @JoinColumn({name:"service_provider_id"})
  service_provider: ServiceProviderEntity;

  @OneToOne(() => JobPostingEntity, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'job_posting_id' })
  job_posting?: JobPostingEntity;

  @CreateDateColumn()
  created_at: Date;

  @DeleteDateColumn()
  deleted_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
