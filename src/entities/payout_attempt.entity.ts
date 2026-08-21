import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  CreateDateColumn,
  Index,
  Unique,
} from 'typeorm';
import { PayoutEntity } from './payout.entity';

export enum PayoutAttemptStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export enum PayoutProvider {
  PAYSTACK = 'PAYSTACK',
}

@Entity({ name: 'payout_attempts' })
@Unique('UQ_PAYOUT_ATTEMPT_NUMBER', ['payout', 'attempt_number'])
export class PayoutAttemptEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index('IDX_PAYOUT_ATTEMPT_PAYOUT')
  @ManyToOne(() => PayoutEntity, (payout) => payout.attempts, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'payout_id' })
  payout!: PayoutEntity;

  /**
   * Sequential attempt number for this payout.
   * Example: 1, 2, 3...
   */
  @Column({
    type: 'int',
  })
  attempt_number!: number;

  /**
   * Provider used for this attempt.
   */
  @Column({
    type: 'enum',
    enum: PayoutProvider,
  })
  provider!: PayoutProvider;

  /**
   * Final result of this attempt.
   */
  @Column({
    type: 'enum',
    enum: PayoutAttemptStatus,
  })
  status!: PayoutAttemptStatus;

  /**
   * Provider's transfer reference/code.
   */
  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  gateway_reference?: string;

  /**
   * Human-readable provider message.
   */
  @Column({
    type: 'text',
    nullable: true,
  })
  provider_message?: string;

  /**
   * Raw provider response as received.
   * Stored as a string for auditing and debugging.
   */
  @Column({
    type: 'longtext',
    nullable: true,
  })
  gateway_response?: string;

  @CreateDateColumn()
  created_at!: Date;
}
