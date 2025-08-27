/* eslint-disable prettier/prettier */
/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToOne,
    PrimaryGeneratedColumn,
} from "typeorm";
import { UserEntity } from "./user.entity";
import { MessageEntity } from "./messages.entity";
import { DbCallStatus } from "src/types";
import { CallEntity } from "./calls.entity";


@Entity({ name: "call_attempts" })
export class CallAttemptEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type:"enum",enum:DbCallStatus,default:DbCallStatus.MISSED})
    status:DbCallStatus

    @OneToOne(() => MessageEntity, (message) => message.call_attempt)
    @JoinColumn()
    message: MessageEntity;

    @OneToOne(() => CallEntity, (callAttempt) => callAttempt.call_attempt,{nullable:true})
    @JoinColumn()
    call?: CallEntity;

    @ManyToOne(() => UserEntity, (user) => user.caller)
    @JoinColumn()
    from: UserEntity;

    @ManyToOne(() => UserEntity, (user) => user.callee)
    @JoinColumn()
    to: UserEntity;

    @CreateDateColumn()
    created_at: string;
}

