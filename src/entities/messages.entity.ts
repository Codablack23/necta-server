/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { UserEntity } from "./user.entity";
import { ConversationEntity } from "./conversations.entity";

@Entity({ name: "messages" })
export class MessageEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column("longtext")
    message: string;

    @ManyToOne(() => ConversationEntity, (conversation) => conversation.messages)
    @JoinColumn()
    conversation: ConversationEntity;

    @OneToMany(() => UserEntity, (user) => user.sent_messages)
    @JoinColumn()
    sender: UserEntity;

    @OneToMany(() => UserEntity, (user) => user.received_messages)
    @JoinColumn()
    receiver: UserEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
