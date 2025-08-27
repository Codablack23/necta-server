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


@Entity({ name: "pinned_conversations" })
@Unique(["pinned_by", "conversation"])
export class PinnedConversationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    message: string;

    @ManyToOne(() => ConversationEntity, (conversation) => conversation.pinned_conversation)
    @JoinColumn()
    conversation: ConversationEntity;

    @ManyToOne(() => UserEntity, (user) => user.pinned_conversations)
    @JoinColumn()
    pinned_by: UserEntity;

    @CreateDateColumn()
    created_at: string;

}
