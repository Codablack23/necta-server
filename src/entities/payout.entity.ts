import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Column,
  OneToMany,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PayoutAttemptEntity } from './payout_attempt.entity';
import { amountTransformer } from './payment.entity';
import { UserEntity } from './user.entity';

export enum PayoutProvider {
  PAYSTACK = 'PAYSTACK',
}

export enum PayoutStatus {
  PENDING = 'PENDING',
  SUCCESS = 'SUCCESS',
}

@Entity({ name: 'payouts' })
export class PayoutEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @OneToMany(() => PayoutAttemptEntity, (attempt) => attempt.payout)
  attempts!: PayoutAttemptEntity[];

  @Index('IDX_PAYOUT_USER')
  @ManyToOne(() => UserEntity, (user) => user.payouts, {
    nullable: false,
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @Column({
    type: 'enum',
    enum: PayoutProvider,
    default: PayoutProvider.PAYSTACK,
  })
  provider!: PayoutProvider;

  @Column({
    type: 'bigint',
    transformer: amountTransformer,
  })
  amount!: number;

  @Column({
    type: 'varchar',
    length: 3,
    default: 'NGN',
  })
  currency!: string;

  @Index('IDX_PAYOUT_STATUS')
  @Column({
    type: 'enum',
    enum: PayoutStatus,
    default: PayoutStatus.PENDING,
  })
  status!: PayoutStatus;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  transferred_at?: Date;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @DeleteDateColumn()
  deleted_at?: Date;
}
