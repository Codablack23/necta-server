/* eslint-disable prettier/prettier */
import {
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
    JoinColumn,
    ManyToOne,
    CreateDateColumn,
    Unique,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity({ name: 'blocked_users' })
@Unique(['sender', 'receiver'])
export class BlockedUsersEntity {

    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => UserEntity, (user) => user.sent_blocks)
    @JoinColumn({ name: 'sender_id' })
    sender: UserEntity;

    @ManyToOne(() => UserEntity, (user) => user.received_blocks)
    @JoinColumn({ name: 'receiver_id' })
    receiver: UserEntity;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}

