/* eslint-disable prettier/prettier */
import { NotificationContext, NotificationContextType } from "src/types";
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { UserNotificationEntity } from "./user-notification.entity";


@Entity({ name: "notifications" })
export class NotificationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type:"enum",enum:NotificationContext})
    context:NotificationContext

    @Column({type:"enum",enum:NotificationContextType})
    context_type:NotificationContextType

    @Column("longtext",{nullable:true})
    context_id:string

    @OneToMany(()=>UserNotificationEntity,(userNotification)=>userNotification.notification)
    user_notifications:UserNotificationEntity[]
    

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
