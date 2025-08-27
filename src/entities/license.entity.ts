/* eslint-disable prettier/prettier */
import {
    Column, CreateDateColumn, DeleteDateColumn, Entity,
    // JoinColumn, ManyToOne, 
    PrimaryGeneratedColumn, UpdateDateColumn
} from "typeorm";


@Entity({ name: "contractor_license" })
export class ContractorLicense {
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

    // @ManyToOne(() => ContractorEntity, (contractor) => contractor.license)
    // @JoinColumn()
    // contractor: ContractorEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string

}