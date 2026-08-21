/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";

import { AttachmentType } from "src/types";
import { JobOffersEntity } from "./offers.entity";
import { JobPostingEntity } from "./job_posting.entity";

@Entity({ name: "project_files" })
export class ProjectFileEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    file_type:string

    @ManyToOne(() => JobOffersEntity, (jobOffer) => jobOffer.project_files)
    @JoinColumn()
    job_offer: JobOffersEntity;
    
    @ManyToOne(() => JobPostingEntity, (jobOffer) => jobOffer.project_files)
    @JoinColumn()
    job_post: JobPostingEntity

    @Column({type:"enum",enum:AttachmentType})
    type:AttachmentType

    @Column("longtext")
    file_name:string

    @Column("bigint")
    file_size:number

    @Column("bigint",{nullable:true})
    file_duration?:number

    @Column("longtext")
    file_url:string

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
