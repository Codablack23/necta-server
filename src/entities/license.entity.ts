/* eslint-disable prettier/prettier */
import {
    Column, CreateDateColumn, DeleteDateColumn, Entity,
    JoinColumn,
    ManyToOne,
    // JoinColumn, ManyToOne, 
    PrimaryGeneratedColumn, UpdateDateColumn
} from "typeorm";
import { ServiceProviderEntity } from "./service_providers.entity";


@Entity({ name: "professional_licenses" })
export class ProfessionalLicenseEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    file_name: string;

    @Column("longtext")
    file_type: string;

    @Column("longtext")
    file_url: string;

    @Column("bigint")
    file_size: number;

    @ManyToOne(() => ServiceProviderEntity, (serviceProvider) => serviceProvider.licenses)
    @JoinColumn()
    service_provider: ServiceProviderEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string

}