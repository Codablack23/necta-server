/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { IdType } from "src/types";

@Entity({ name: "kyc" })
export class KycEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column({type:"enum",enum:IdType})
    id_type: IdType

    @Column("boolean",{default: false})
    is_verified: boolean

    @Column("longtext")
    id_number: string

    @Column("longtext")
    id_selfie: string

    @OneToOne(()=>UserEntity,(user)=>user.kyc)
    user:UserEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}