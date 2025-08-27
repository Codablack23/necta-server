/* eslint-disable prettier/prettier */
import {
    Entity,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    OneToOne,
    OneToMany,
    JoinColumn,
    Column,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { TransactionEntity, TransactionType } from './transactions.entity';

/**
 * WalletEntity represents a user wallet.
 * System transactions do not use wallets.
 */
@Entity({ name: 'wallets' })
export class WalletEntity {
    private static readonly WITHDRAWAL_FEE_PERCENTAGE = 0.05;

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToOne(() => UserEntity, (user) => user.wallet)
    @JoinColumn()
    user: UserEntity;

    @OneToMany(() => TransactionEntity, (transaction) => transaction.wallet, {
        cascade: true,
    })
    transactions: TransactionEntity[];

    @Column({ type: 'varchar', length: 3, default: 'NGN' })
    currency: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @DeleteDateColumn()
    deleted_at?: Date;

    /**
     * Total balance = sum of (credits - debits), including escrow funds.
     */
    async getBalance(): Promise<number> {
        if (!this.transactions || this.transactions.length === 0) return 0;

        let balance = 0;
        for (const tx of this.transactions) {
            if (
                tx.type === TransactionType.DEBIT &&
                tx.isEscrow &&
                tx.held === true
            ) {
                continue;
            }

            if (tx.type === TransactionType.CREDIT) balance += tx.amount;
            else if (tx.type === TransactionType.DEBIT) balance -= tx.amount;
        }

        return balance;
    }
    /**
     * Held escrow funds = DEBIT where isEscrow === true && held === true
     *                    minus DEBIT where isEscrow === true && held === false
     */
    async getHeldFunds(): Promise<number> {
        if (!this.transactions || this.transactions.length === 0) return 0;

        let held = 0;
        for (const tx of this.transactions) {
            if (tx.type === TransactionType.DEBIT && tx.isEscrow) {
                if (tx.held === true) held += tx.amount;
                else if (tx.held === false) held -= tx.amount;
            }
        }

        return held;
    }

    /**
     * Available balance = getBalance() - getHeldFunds()
     */
    async getAvailableBalance(): Promise<number> {
        const balance = await this.getBalance();
        const held = await this.getHeldFunds();
        return balance - held;
    }

    /**
     * Checks if user can withdraw a given amount, including 5% fee.
     */
    async canWithdraw(requestedAmount: number): Promise<boolean> {
        const fee = requestedAmount * WalletEntity.WITHDRAWAL_FEE_PERCENTAGE;
        const total = requestedAmount + fee;

        const available = await this.getAvailableBalance();
        return available >= total;
    }
}
