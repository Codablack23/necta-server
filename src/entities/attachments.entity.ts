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
} from "typeorm";

import { MessageEntity } from "./messages.entity";
import { AttachmentType } from "src/types";

@Entity({ name: "message_attachments" })
export class MessageAttachmentEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    file_type:string

    @ManyToOne(() => MessageEntity, (message) => message.attachments)
    @JoinColumn()
    message: MessageEntity;

    @Column({type:"enum",enum:AttachmentType})
    type:AttachmentType

    @Column("longtext")
    file_name:string

    @Column("bigint")
    file_size:number

    @Column("bigint",{nullable:true})
    file_duration?:number

    @Column("longtext")
    file_url:string

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
