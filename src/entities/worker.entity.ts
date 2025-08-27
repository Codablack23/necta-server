/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { WorkerJobsEntity } from "./works.entity";

@Entity({ name: "workers" })
export class WorkerEntity {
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

    @Column("json", { nullable: true })
    skills?: string[]

    @Column("longtext")
    profile_picture: string

    @Column("longtext")
    banner: string

    @Column("longtext", { nullable: true })
    description: string

    @OneToOne(() => UserEntity, (user) => user.worker_profile)
    user: UserEntity

    @OneToMany(() => WorkerJobsEntity, (jobs) => jobs.worker, { nullable: true })
    @JoinColumn()
    jobs: WorkerJobsEntity[]

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string

}