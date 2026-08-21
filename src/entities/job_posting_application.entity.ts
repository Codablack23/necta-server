/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { JobPostingEntity } from "./job_posting.entity";
import { ApplicationResumeEntity } from "./resumes.entity";
import { ServiceProviderEntity } from "./service_providers.entity";

/* ------------------------------------------------
   FILE-LOCAL ENUM (NOT EXPORTED)
-------------------------------------------------*/
export enum JobPostingApplicationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
  WITHDRAWN = "WITHDRAWN",
}

@Unique(["applicant", "job_posting"])
@Entity({ name: "job_posting_applications" })
export class JobPostingApplicationEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("longtext")
  message: string;

  /* ---------------- RELATIONS ---------------- */

  @Index()
  @ManyToOne(() => ServiceProviderEntity, (serviceProvider) => serviceProvider.applications, {
    nullable: false,
  })
  @JoinColumn({ name: "applicant_id" })
  applicant: ServiceProviderEntity;

  @OneToMany(() => ApplicationResumeEntity, (resumes) => resumes.application, {
    nullable: false,
  })
  resumes: ApplicationResumeEntity[];

  @Index()
  @ManyToOne(() => JobPostingEntity, (jobPosting) => jobPosting.applications, {
    nullable: false,
  })
  @JoinColumn({ name: "job_posting_id" })
  job_posting: JobPostingEntity;

  /* ---------------- STATUS ---------------- */

  @Column({
    type: "enum",
    enum: JobPostingApplicationStatus,
    default: JobPostingApplicationStatus.PENDING,
  })
  status: JobPostingApplicationStatus;

  /* ---------------- TIMESTAMPS ---------------- */

  @CreateDateColumn({ type: "datetime" })
  created_at: Date;

  @UpdateDateColumn({ type: "datetime" })
  updated_at: Date;

  @DeleteDateColumn({ type: "datetime", nullable: true })
  deleted_at?: Date;
}
