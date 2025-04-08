/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "workers" })
export class WorkerEntity {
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
    skills: string

    @Column("longtext")
    profile_picture: string

    @OneToOne(() => UserEntity, (user) => user.worker_profile)
    @JoinColumn()
    user: UserEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string

}