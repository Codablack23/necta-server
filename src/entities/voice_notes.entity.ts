/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

import { MessageEntity } from "./messages.entity";


@Entity({ name: "message_voice_notes" })
export class MessageVoiceNoteEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    file_type:string

    @OneToOne(() => MessageEntity, (message) => message.voice_note)
    @JoinColumn()
    message: MessageEntity;

    @Column("longtext")
    file_name:string

    @Column("bigint")
    file_size:number

    @Column("bigint",{nullable:true})
    file_duration:number

    @Column("longtext")
    file_url:string

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
