/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "kyc" })
export class KycEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column("longtext")
    id_type: string

    @Column("boolean",{default: false})
    is_verified: boolean

    @Column("longtext")
    id_number: string

    @OneToOne(()=>UserEntity,(user)=>user.kyc)
    user:UserEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}