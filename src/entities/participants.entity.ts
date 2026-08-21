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
import { UserEntity } from "./user.entity";
import { ParticipantStatus } from "src/types";
import { ConversationEntity } from "./conversations.entity";


@Entity({ name: "conversation_participants" })
export class ConversationParticipantEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("datetime",{nullable:true})
    disabled_at?: Date;

    @Column({enum:ParticipantStatus,type:"enum",default:ParticipantStatus.ACTIVE})
    type:ParticipantStatus

    @ManyToOne(() => UserEntity, (user) => user.conversation_participants)
    @JoinColumn()
    user: UserEntity;
    
    @ManyToOne(() => ConversationEntity, (conversations) => conversations.participants)
    @JoinColumn()
    conversation: ConversationEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
