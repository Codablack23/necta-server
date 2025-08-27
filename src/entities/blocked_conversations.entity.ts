/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    Unique,
} from "typeorm";
import { UserEntity } from "./user.entity";
import { ConversationEntity } from "./conversations.entity";


@Entity({ name: "blocked_conversations" })
@Unique(["blocked_by", "conversation"])
export class BlockedConversationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    message: string;

    @ManyToOne(() => ConversationEntity, (conversation) => conversation.blocked_conversation)
    @JoinColumn()
    conversation: ConversationEntity;

    @ManyToOne(() => UserEntity, (user) => user.blocked_conversations)
    @JoinColumn()
    blocked_by: UserEntity;

    @CreateDateColumn()
    created_at: string;

}
