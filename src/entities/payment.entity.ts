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

import { UserEntity } from './user.entity';
import { JobOffersEntity } from './offers.entity';


export enum PaymentCategory {
  JOB_OFFER = 'JOB_OFFER',
  WALLET = 'WALLET',
}

/**
 * Enum representing if the transaction is a debit or credit.
 */
export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

/**
 * Enum representing if the transaction is a debit or credit.
 */
export enum PaymentSource {
    PAYSTACK = 'PAYSTACK',
}

export enum PaymentStatus {
    PENDING = 'PENDING',
    SUCCESS = 'SUCCESS',
    FAILED = 'FAILED',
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
@Entity({ name: 'payments' })
export class PaymentEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @DeleteDateColumn()
    deleted_at?: Date;

    @ManyToOne(() => UserEntity, (user) => user.payments)
    @JoinColumn()
    user?: UserEntity;


    @ManyToOne(() => JobOffersEntity, (jobOffer) => jobOffer.payments)
    @JoinColumn()
    job_offer?: JobOffersEntity;

    @Column({ type: 'enum', enum: PaymentSource, default: PaymentSource.PAYSTACK })
    source: PaymentSource;

    @Column({
        type: 'bigint',
        transformer: amountTransformer,
    })
    amount: number;

    @Column({ type: 'timestamp', nullable: true })
    paid_at?: Date;


    @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
    status: PaymentStatus; 
    
    @Column({ type: 'enum', enum: TransactionType, default:TransactionType.CREDIT })
    type: TransactionType;
    
    @Column({ type: 'enum', enum: PaymentCategory, default: PaymentCategory.WALLET })
    category: PaymentCategory;

    @Column({ type: 'varchar', length: 3, default: "NGN" })
    currency: string;

    @Column({ type: 'longtext', nullable: true, unique: true })
    reference: string;

}
