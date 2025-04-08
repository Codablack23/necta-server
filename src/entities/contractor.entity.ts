/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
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

    @Column("json")
    liscense: string

    @Column("longtext")
    profile_picture: string

    @OneToOne(() => UserEntity, (user) => user.contractor_profile)
    @JoinColumn()
    user: UserEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string


}