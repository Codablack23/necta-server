/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { WorkerEntity } from "./worker.entity";
import { ContractorEntity } from "./contractor.entity";

@Entity({ name: "worker_jobs" })
export class WorkerJobsEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    title: string

    @Column("longtext")
    description: string

    @Column("json")
    images: string[]

    @ManyToOne(() => WorkerEntity, (worker) => worker.jobs)
    @JoinColumn()
    worker: WorkerEntity

    @ManyToOne(() => ContractorEntity, (contractor) => contractor.jobs)
    @JoinColumn()
    contractor: ContractorEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string

}