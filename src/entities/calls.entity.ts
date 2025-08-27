/* eslint-disable prettier/prettier */
/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    Entity,
    JoinColumn,
    OneToOne,
    PrimaryGeneratedColumn,
} from "typeorm";
import { CallAttemptEntity } from "./call_attempt.entity";



@Entity({ name: "calls" })
export class CallEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("bigint")
    duration: number;

    @OneToOne(() => CallAttemptEntity, (callAttempt) => callAttempt.call)
    @JoinColumn()
    call_attempt: CallAttemptEntity;

    @CreateDateColumn()
    created_at: string;

    @Column("datetime")
    ended_at: string;

}
