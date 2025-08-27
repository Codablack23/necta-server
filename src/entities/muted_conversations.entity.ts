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


@Entity({ name: "muted_conversations" })
@Unique(["muted_by", "conversation"])
export class MutedConversationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    message: string;

    @ManyToOne(() => ConversationEntity, (conversation) => conversation.muted_conversation)
    @JoinColumn()
    conversation: ConversationEntity;

    @ManyToOne(() => UserEntity, (user) => user.muted_conversations)
    @JoinColumn()
    muted_by: UserEntity;

    @CreateDateColumn()
    created_at: string;

}
