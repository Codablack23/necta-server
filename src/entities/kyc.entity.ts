/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { IdType, KYCStatus } from "src/types";
import { KycRetryEntity } from "./kyc_retries.entity";

@Entity({ name: "kyc" })
export class KycEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type:"enum",enum:IdType})
    id_type: IdType

    @Column("boolean",{default: false})
    is_verified: boolean

    @Column("longtext")
    id_number: string

    @Column({type:"enum",enum:KYCStatus,default:KYCStatus.PENDING})
    status: KYCStatus

    @Column("longtext")
    id_selfie: string

    @OneToOne(()=>UserEntity,(user)=>user.kyc)
    user:UserEntity

    @OneToMany(()=>KycRetryEntity,(kycRetries)=>kycRetries.kyc)
    kyc_retries:KycRetryEntity[]

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}