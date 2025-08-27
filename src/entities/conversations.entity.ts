/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { MessageEntity } from "./messages.entity";
import { UserEntity } from "./user.entity";
import { IssueEntity } from "./issues.entity";
import { JobOffersEntity } from "./offers.entity";
import { ConversationStatus, ConversationType } from "src/types";
import { BlockedConversationEntity } from "./blocked_conversations.entity";
import { MutedConversationEntity } from "./muted_conversations.entity";
import { PinnedConversationEntity } from "./pinned_conversations.entity";


@Entity({ name: "conversations" })
export class ConversationEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("datetime",{nullable:true})
    closed_at?: Date;

    @Column({enum:ConversationType,type:"enum",default:ConversationType.DIRECT_MESSAGE})
    type:ConversationType

    @Column({enum:ConversationStatus,type:"enum",default:ConversationStatus.OPEN})
    status:ConversationStatus

    @ManyToOne(() => IssueEntity, (issue) => issue.conversation,{nullable:true,cascade:["remove"]})
    @JoinColumn()
    issue: IssueEntity[];

    @OneToOne(() => JobOffersEntity, (jobOffer) => jobOffer.conversation,{nullable:true,cascade:["remove"]})
    @JoinColumn()
    job_offer: JobOffersEntity

    @OneToMany(() => BlockedConversationEntity, (blocked) => blocked.conversation,{cascade:["remove"]})
    blocked_conversation: BlockedConversationEntity[]

    @OneToMany(() => MutedConversationEntity, (muted) => muted.conversation,{cascade:["remove"]})
    muted_conversation: MutedConversationEntity[]

    @OneToMany(() => PinnedConversationEntity, (pinned) => pinned.conversation,{cascade:["remove"]})
    pinned_conversation: PinnedConversationEntity[]

    @OneToMany(() => MessageEntity, (message) => message.conversation)
    messages: MessageEntity[];

    @ManyToOne(() => UserEntity, (user) => user.initiated_conversations)
    @JoinColumn()
    initiator: UserEntity;

    @ManyToOne(() => UserEntity, (user) => user.received_conversations)
    @JoinColumn()
    receiver: UserEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
