/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { KycEntity } from "./kyc.entity";

@Entity({ name: "kyc_retries" })
export class KycRetryEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @ManyToOne(()=>UserEntity,(user)=>user.kyc_retries)
    user:UserEntity

    @ManyToOne(()=>KycEntity,(kyc)=>kyc.kyc_retries)
    kyc:KycEntity

    @CreateDateColumn()
    created_at: string

    @Column({ type: 'timestamp',nullable: true })
    next_retry_at?: Date;

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}