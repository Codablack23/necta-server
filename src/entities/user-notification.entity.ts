/* eslint-disable prettier/prettier */

import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { NotificationEntity } from "./notification.entity";
import { UserEntity } from "./user.entity";
import { AccountType } from "src/types";


@Entity({ name: "user_notifications" })
export class UserNotificationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("boolean",{default:false})
    is_read:boolean

    @Column({type:"enum",enum:AccountType})
    receiver_role:AccountType

    @ManyToOne(()=>NotificationEntity,(notification)=>notification.user_notifications)
    notification:NotificationEntity

    @ManyToOne(()=>UserEntity,(user)=>user.notifications)
    receiver:UserEntity

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
