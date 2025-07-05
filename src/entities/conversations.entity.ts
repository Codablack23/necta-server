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
import { MessageEntity } from "./messages.entity";
import { UserEntity } from "./user.entity";
import { IssueEntity } from "./issues.entity";


@Entity({ name: "conversations" })
export class ConversationEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column("datetime",{nullable:true})
    closed_at?: Date;

    @ManyToOne(() => IssueEntity, (issue) => issue.conversation)
    @JoinColumn()
    issue: IssueEntity[];

    @OneToMany(() => MessageEntity, (message) => message.conversation)
    @JoinColumn()
    messages: MessageEntity[];

    @OneToMany(() => UserEntity, (user) => user.initiated_conversations)
    @JoinColumn()
    initiator: UserEntity;

    @OneToMany(() => UserEntity, (user) => user.received_conversations)
    @JoinColumn()
    receiver: UserEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
