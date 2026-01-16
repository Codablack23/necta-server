/* eslint-disable prettier/prettier */
import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  Column,
  ValueTransformer,
} from 'typeorm';

import { WalletEntity } from './wallet.entity';
import { JobOffersEntity } from './offers.entity';
import { JobPostingEntity } from './job_posting.entity';

/**
 * Enum representing if the transaction is a debit or credit.
 */
export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

/**
 * Enum indicating the business purpose of a transaction.
 */
export enum TransactionPurpose {
  FUNDING = 'FUNDING',
  PAYMENT = 'PAYMENT',
  ESCROW = 'ESCROW',
  ESCROW_RELEASE = 'ESCROW_RELEASE',
  REFUND = 'REFUND',
  CHARGE = 'CHARGE',
  WITHDRAWAL = 'WITHDRAWAL',
  OTHER = 'OTHER',
}

/**
 * Enum to classify the type of user involved in a transaction.
 */
export enum UserType {
  SYSTEM = 'SYSTEM',
  CLIENT = 'CLIENT',
  WORKER = 'WORKER',
  CONTRACTOR = 'CONTRACTOR',
}

/**
 * Converts between float amounts and integer smallest currency units (e.g., kobo).
 */
export const amountTransformer: ValueTransformer = {
  to: (entityValue: number) => Math.round(entityValue * 100),
  from: (databaseValue: number) => databaseValue / 100,
};

/**
 * Represents a wallet transaction (credit or debit).
 * Supports escrow logic with `isEscrow` and `held` flags.
 */
@Entity({ name: 'transactions' })
export class TransactionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at?: Date;

  /**
   * The wallet involved in the transaction.
   * May be null for system transactions.
   */
  @ManyToOne(() => WalletEntity, (wallet) => wallet.transactions, { nullable: true })
  @JoinColumn()
  wallet?: WalletEntity;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column({ type: 'enum', enum: TransactionPurpose })
  purpose: TransactionPurpose;

  @Column({
    type: 'bigint',
    transformer: amountTransformer,
  })
  amount: number;

  @Column({ type: 'varchar', length: 3 })
  currency: string;

  @Column({ type: 'enum', enum: UserType })
  userType: UserType;

  /**
   * Optional invoice or service this transaction is related to.
   */
  @ManyToOne(()=>JobOffersEntity,(jobOffer)=>jobOffer.transactions,{nullable:true})
  job_offer:JobOffersEntity

  /**
   * Optional invoice or service this transaction is related to.
   */
  @ManyToOne(()=>JobPostingEntity,(jobPosting)=>jobPosting.transactions,{nullable:true})
  job_posting:JobPostingEntity


  @Column({ type: 'varchar', length: 255, nullable: true })
  description?: string;

  @Column({ type: 'varchar', nullable: true, unique: false })
  reference?: string;

  /**
   * Indicates whether this transaction is related to an escrow process.
   */
  @Column({ type: 'boolean', default: false })
  isEscrow: boolean;

  /**
   * If true, this escrow transaction is still holding funds.
   * Used to calculate held funds separately.
   */
  @Column({ type: 'boolean', default: false })
  held: boolean;
}
