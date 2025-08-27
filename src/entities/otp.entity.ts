/* eslint-disable prettier/prettier */

import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity({ name: 'otp_codes' })
export class OtpEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column('text')
    otp_hash: string;  // OTP stored hashed

    @Column('timestamp')
    expires_at: Date;

    @ManyToOne(() => UserEntity, (user) => user.otp, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: UserEntity;

    @Column('uuid')
    user_id: string;  // foreign key to user

    @Column('boolean', { default: false })
    verified: boolean;

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}
