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
import { JobPostingApplicationEntity } from "./job_posting_application.entity";

@Entity({ name: "application_resumes" })
export class ApplicationResumeEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    file_type:string

    @ManyToOne(() => JobPostingApplicationEntity, (application) => application.resumes)
    @JoinColumn()
    application: JobPostingApplicationEntity;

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
