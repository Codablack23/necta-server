/* eslint-disable prettier/prettier */
import { AccountType, AuthType, UserStatus, UserType } from 'src/types/accounts.type';
import {
  BeforeInsert,
  OneToMany,
  OneToOne,
  JoinColumn,
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import * as bcrypt from 'bcrypt';
import { KycEntity } from './kyc.entity';
import { OtpEntity } from './otp.entity';
import { WalletEntity } from './wallet.entity';
import { WorkerReviews } from './reviews.entity';
import { JobOffersEntity } from './offers.entity';
import { MessageEntity } from './messages.entity';
import { DisputeEntity } from './disputes.entity';
import { KycRetryEntity } from './kyc_retries.entity';
import { BlockedConversationEntity } from './blocked_conversations.entity';
import { MutedConversationEntity } from './muted_conversations.entity';
import { CallAttemptEntity } from './call_attempt.entity';
import { PinnedConversationEntity } from './pinned_conversations.entity';
import { PaymentEntity } from './payment.entity';
import { UserNotificationEntity } from './user-notification.entity';
import { SensitiveTokenEntity } from './sensitive_token.entity';
import { FavouriteEntity } from './favourites.entity';
import { BlockedUsersEntity } from './block_users.entity';
import { UserLocationEntity } from './location.entity';
import { DisabledNotificationEntity } from './disabled_notification.entity';
import { TerminationRequestEntity } from './termination_request.entity';
import { IssueEntity } from './issues.entity';
import { JobPostingEntity } from './job_posting.entity';
import { AdminProfileEntity } from './admin.entity';
import { ActivityEntity } from './activity.entity';
import { ServiceProviderEntity } from './service_providers.entity';
import { ConversationParticipantEntity } from './participants.entity';
import { EarningEntity } from './earnings.entity';
import { PayoutEntity } from './payout.entity';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('longtext', { unique: true, name: 'email' })
  email: string;

  @Column('longtext', { nullable: true, name: 'security_question' })
  security_question: string;

  @Column('longtext', { nullable: true, name: 'security_question_answer' })
  security_question_answer: string;

  @Column('longtext', { name: 'password' })
  password: string;

  @Column('boolean', { default: false, name: 'email_verified' })
  email_verified: boolean;

  @Column("text", { nullable: true })
  bvn?:string

  @Column('boolean', { default: true, name: 'password_changed' })
  password_changed: boolean;

  @Column({
    type: 'enum',
    enum: UserType,
    default: UserType.USER,
  })
  user_type: UserType;
  
  @Column({
    type: 'enum',
    enum: AccountType,
    nullable:true
  })
  account_type?: AccountType;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ONBOARDING,
    name: 'status',
  })
  status: UserStatus;

  @Column({
    type: 'enum',
    enum: AuthType,
    default: AuthType.FORM,
    name: 'auth_type',
  })
  auth_type: AuthType;

  @Column('longtext', { nullable: true, name: 'pin' })
  pin: string;

  @Column('longtext')
  firstname: string;

  @Column('longtext')
  lastname: string;

  @Column('longtext')
  phone_number: string;

  @Column('longtext')
  avatar: string;

  @Column('longtext')
  country: string;

  // Internally stores string, exposed as string[]
  @Column('longtext', { name: 'contractor_preference' })
  private _contractor_preference: string;

  @Column('longtext', { name: 'worker_preference' })
  private _worker_preference: string;

  @OneToOne(() => AdminProfileEntity, (admin) => admin.user)
  @JoinColumn({ name: 'admin_profile_id' })
  admin_profile: AdminProfileEntity;

  @OneToOne(() => WalletEntity, (wallet) => wallet.user)
  wallet: WalletEntity;

  @OneToOne(() => UserLocationEntity, (location) => location.user)
  @JoinColumn()
  location: UserLocationEntity;

  @OneToOne(() => ServiceProviderEntity, (serviceProvider) => serviceProvider.user)
  service_provider: ServiceProviderEntity;

  @OneToMany(() => KycRetryEntity, (kycRetries) => kycRetries.user)
  kyc_retries: KycRetryEntity[];

  @OneToMany(() => JobPostingEntity, (jobPosting) => jobPosting.sender)
  posted_jobs: JobPostingEntity[];
  
  @OneToMany(() => EarningEntity, (earning) => earning.user)
  earnings: EarningEntity[];
  
  @OneToMany(() => PayoutEntity, (payout) => payout.user)
  payouts: PayoutEntity[];

  @OneToMany(
    () => DisabledNotificationEntity,
    (disabled_notifications) => disabled_notifications.user,
  )
  disabled_notifications: DisabledNotificationEntity[];

  @OneToMany(() => PaymentEntity, (payments) => payments.user)
  payments: PaymentEntity[];

  @OneToMany(() => FavouriteEntity, (favourite) => favourite.sender)
  sent_favourites: FavouriteEntity[];

  @OneToMany(() => FavouriteEntity, (favourite) => favourite.receiver)
  received_favourites: FavouriteEntity[];

  @OneToMany(() => BlockedUsersEntity, (blocked) => blocked.sender)
  sent_blocks: BlockedUsersEntity[];

  @OneToMany(() => BlockedUsersEntity, (blocked) => blocked.receiver)
  received_blocks: BlockedUsersEntity[];

  @OneToMany(() => SensitiveTokenEntity, (action) => action.user)
  sensitive_action_tokens: SensitiveTokenEntity[];

  @OneToMany(
    () => UserNotificationEntity,
    (notification) => notification.receiver,
  )
  notifications: UserNotificationEntity[];

  @OneToMany(() => OtpEntity, (otp) => otp.user)
  otp: OtpEntity[];

  @OneToMany(() => JobOffersEntity, (jobOffer) => jobOffer.sender)
  sent_job_offers: JobOffersEntity[];


  @OneToMany(() => ActivityEntity, (activity) => activity.user)
  activities: ActivityEntity[];

  @OneToMany(() => IssueEntity, (issues) => issues.user)
  issues: IssueEntity[];

  @OneToMany(() => DisputeEntity, (dispute) => dispute.sender)
  sent_disputes: DisputeEntity[];

  @OneToMany(() => DisputeEntity, (dispute) => dispute.receiver)
  received_disputes: DisputeEntity[];

  @OneToMany(() => WorkerReviews, (review) => review.sender)
  sent_reviews: WorkerReviews[];

  @OneToMany(() => WorkerReviews, (review) => review.receiver)
  received_reviews: WorkerReviews[];

  @OneToMany(() => CallAttemptEntity, (callAttempt) => callAttempt.from)
  caller: CallAttemptEntity[];

  @OneToMany(() => CallAttemptEntity, (callAttempt) => callAttempt.to)
  callee: CallAttemptEntity[];

  @OneToMany(() => MessageEntity, (message) => message.sender)
  sent_messages: MessageEntity[];

  @OneToMany(() => TerminationRequestEntity, (message) => message.sender)
  termination_requests: TerminationRequestEntity[];

  @OneToMany(() => ConversationParticipantEntity, (participant) => participant.user)
  conversation_participants: ConversationParticipantEntity[];

  @OneToMany(
    () => BlockedConversationEntity,
    (conversation) => conversation.blocked_by,
  )
  blocked_conversations: BlockedConversationEntity[];

  @OneToMany(
    () => PinnedConversationEntity,
    (conversation) => conversation.pinned_by,
  )
  pinned_conversations: PinnedConversationEntity[];

  @OneToMany(
    () => MutedConversationEntity,
    (conversation) => conversation.muted_by,
  )
  muted_conversations: MutedConversationEntity[];

  @OneToOne(() => KycEntity, (kyc) => kyc.user)
  @JoinColumn({ name: 'kyc_id' })
  kyc: KycEntity;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @DeleteDateColumn({ nullable: true, name: 'deleted_at' })
  deleted_at?: Date;

  @UpdateDateColumn({ nullable: true, name: 'updated_at' })
  updated_at?: Date;

  @BeforeInsert()
  async hashPassword() {
    this.password = await bcrypt.hash(this.password, 10);
  }

    // Getter/Setter for contractor_preference
    get contractor_preference(): string[] {
        return this._contractor_preference
            ? this._contractor_preference.split(",").map((v) => v.trim())
            : [];
    }

    set contractor_preference(value: string[]) {
        this._contractor_preference = value.join(",");
    }

    // Getter/Setter for worker_preference
    get worker_preference(): string[] {
        return this._worker_preference
            ? this._worker_preference.split(",").map((v) => v.trim())
            : [];
    }

    set worker_preference(value: string[]) {
        this._worker_preference = value.join(",");
    }
}
