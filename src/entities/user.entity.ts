/* eslint-disable prettier/prettier */

import { AccountType, AuthType, UserStatus } from "src/types/accounts.type";
import { BeforeInsert, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import {
    Column,
    Entity,
    PrimaryGeneratedColumn,
    CreateDateColumn,
    DeleteDateColumn,
    UpdateDateColumn
} from 'typeorm';
import { ClientEntity } from "./client.entity";
import { ContractorEntity } from "./contractor.entity";
import { WorkerEntity } from "./worker.entity";
import * as bcrypt from 'bcrypt';
import { KycEntity } from "./kyc.entity";
import { OtpEntity } from "./otp.entity";
import { WalletEntity } from "./wallet.entity";

@Entity({name: "users"})
export class UserEntity {

    @PrimaryGeneratedColumn("uuid")
    id:string

    @Column("longtext",{unique: true})
    email:string

    @Column("longtext",{nullable: true})
    security_question:string

    @Column("longtext",{nullable: true})
    security_question_answer:string

    @Column("longtext")
    password:string

    @Column("boolean",{default:false})
    email_verified:boolean

    @Column({
        type:"enum",
        enum:AccountType,
        default:AccountType.PENDING
    })
    account_type:AccountType

    @Column({
        type:"enum",
        enum:UserStatus,
        default:UserStatus.ONBOARDING
    })
    status:UserStatus

    @Column({
        type:"enum",
        enum:AuthType,
        default:AuthType.FORM
    })
    auth_type:AuthType

    @Column("longtext",{nullable:true})
    pin:string

    @OneToOne(()=>ClientEntity,(client)=>client.user)
    @JoinColumn()
    client_profile:ClientEntity

    @OneToOne(()=>WalletEntity,(wallet)=>wallet.user)
    @JoinColumn()
    wallet:WalletEntity

    @OneToOne(()=>ContractorEntity,(contractor)=>contractor.user)
    @JoinColumn()
    contractor_profile:ContractorEntity

    @OneToMany(()=>OtpEntity,(otp)=>otp.user)
    @JoinColumn()
    otp:OtpEntity

    @OneToOne(()=>KycEntity,(kyc)=>kyc.user)
    @JoinColumn()
    kyc:KycEntity

    @OneToOne(()=>WorkerEntity,(worker)=>worker.user)
    @JoinColumn()
    worker_profile:WorkerEntity

    @CreateDateColumn()
    created_at:string

    @DeleteDateColumn()
    deleted_at:string

    @UpdateDateColumn()
    updated_at:string

    @BeforeInsert()
    async hashPassword() {
      this.password = await bcrypt.hash(this.password, 10);
    }

}
