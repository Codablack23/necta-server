/* eslint-disable prettier/prettier */
import { NotificationContext, NotificationContextType } from "src/types";
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";


@Entity({ name: "notifications" })
export class NotificationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type:"enum",enum:NotificationContext})
    context:NotificationContext

    @Column({type:"enum",enum:NotificationContextType})
    context_type:NotificationContextType

    @Column("longtext",{nullable:true})
    title:string
    
    @Column("longtext",{nullable:true})
    message:string
    
    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
