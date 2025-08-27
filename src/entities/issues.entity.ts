/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { ConversationEntity } from "./conversations.entity";
import { DisputeEntity } from "./disputes.entity";


@Entity({ name: "issues" })
export class IssueEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("datetime")
    resolved_at: Date;

    @OneToMany(() => ConversationEntity, (conversation) => conversation.issue)
    @JoinColumn()
    conversation: ConversationEntity[];

    @OneToOne(() => DisputeEntity, (dispute) => dispute.issue)
    @JoinColumn()
    dispute: DisputeEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
