/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";
import { UserEntity } from "./user.entity";
import { WorkerJobsEntity } from "./works.entity";

@Entity({ name: "contractors" })
export class ContractorEntity {
    @PrimaryGeneratedColumn("uuid")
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

    @Column("longtext", { nullable: true })
    description: string

    @Column("json", { nullable: true })
    license?: Record<string, any>[]

    @Column("longtext")
    profile_picture: string

    @Column("longtext")
    banner: string

    @OneToOne(() => UserEntity, (user) => user.contractor_profile)
    user: UserEntity

    @OneToMany(() => WorkerJobsEntity, (jobs) => jobs.contractor, { nullable: true })
    @JoinColumn()
    jobs: WorkerJobsEntity[]

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string


}