/* eslint-disable prettier/prettier */

import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    Index,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

export enum NotificationContext {
    JOB_OFFER_REJECTION = "JOB_OFFER_REJECTION",
    JOB_OFFER_ACCEPTANCE = "JOB_OFFER_ACCEPTANCE",
    NEW_MESSAGE = "NEW_MESSAGE",
    JOB_TERMINATION_REQUEST = "JOB_TERMINATION_REQUEST",
    NEW_JOB_OFFER_MESSAGE = "NEW_JOB_OFFER_MESSAGE",
    MILESTONE_COMPLETED = "MILESTONE_COMPLETED",
    TERMS_OF_SERVICE = "TERMS_OF_SERVICE",
    FUNDING_SUCCESSFUL = "PAYMENT_RECEIVED",
    WITHDRAW_SUCCESSFUL = "WITHDRAW_SUCCESSFUL"
}

export enum NotificationContextType {
    JOB_OFFER = "JOB_OFFER",
    MESSAGE = "MESSAGE",
    JOB_OFFER_MESSAGE = "JOB_OFFER_MESSAGE",
    SYSTEM = "TERMS_OF_SERVICE",
    TRANSACTION = "TRANSACTION",
}

import { UserEntity } from "./user.entity";


@Entity({ name: "user_notifications" })
export class UserNotificationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("boolean", { default: false })
    is_read: boolean

    @Column({ type: "enum", enum: NotificationContext })
    context: NotificationContext

    @Column({ type: "enum", enum: NotificationContextType })
    context_type: NotificationContextType

    @Column("longtext", { nullable: true })
    title: string

    @Column("longtext", { nullable: true })
    message: string

    @Index()
    @ManyToOne(() => UserEntity, (user) => user.notifications)
    receiver: UserEntity

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
