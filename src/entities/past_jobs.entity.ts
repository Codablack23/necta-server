/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ServiceProviderEntity } from "./service_providers.entity";

@Entity({ name: "past_jobs" })
export class PastJobEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    title: string

    @Column("longtext")
    description: string

    @Column("simple-array")
    images: string[]

    @ManyToOne(() => ServiceProviderEntity, (serviceProvider) => serviceProvider.jobs)
    @JoinColumn()
    service_provider: ServiceProviderEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string

}