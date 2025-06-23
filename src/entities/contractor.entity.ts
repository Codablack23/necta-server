/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "contractors" })
export class ContractorEntity {
    @PrimaryGeneratedColumn()
    id: string;

    @Column("longtext")
    firstname: string

    @Column("longtext")
    lastname: string

    @Column("longtext")
    phone_number: string

    @Column("longtext")
    country: string

    @Column("longtext")
    engineering_type: string

    @Column("longtext",{nullable:true,default:`Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.`})
    description: string

    @Column("json",{nullable:true})
    license: Record<string,any>

    @Column("longtext")
    profile_picture: string

    @OneToOne(() => UserEntity, (user) => user.contractor_profile)
    user: UserEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string


}