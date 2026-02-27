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
  UpdateDateColumn,
} from "typeorm";
import { UserEntity } from "./user.entity";
import { JobOfferPaymentType, JobPostingStatus } from "src/types/offers.types";
import { amountTransformer, TransactionEntity } from "./transactions.entity";
import { JobPostingApplicationEntity } from "./job_posting_application.entity";
import { MilestoneStatus } from "src/types";

/* ------------------------------------------------
   FILE-LOCAL TYPES (NOT EXPORTED)
-------------------------------------------------*/
type JobPostingMilestone = {
  id: string;
  budget: number;
  description: string;
  start_date:string,
  end_date:string,
  status: MilestoneStatus;
};

/* ------------------------------------------------
   FILE-LOCAL JSON TRANSFORMER
   (LONGTEXT, MIGRATION-SAFE)
-------------------------------------------------*/
const jsonTransformer = {
  to(value: any) {
    if (value === undefined || value === null) return null;
    return JSON.stringify(value);
  },
  from(value: string | null) {
    if (!value) return null;
    console.log({value,target:"from"})

    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  },
};

@Entity({ name: "job_posting" })
export class JobPostingEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("longtext")
  project_title: string;

  @Column("longtext")
  target: string;

  @Index()
  @Column({
    type: "enum",
    enum: JobPostingStatus,
    default: JobPostingStatus.OPEN,
  })
  status: JobPostingStatus;

  @Column({
    type: "enum",
    enum: JobOfferPaymentType,
  })
  payment_type: JobOfferPaymentType;

  @Column("longtext")
  project_description: string;

  @Column({ type: "longtext", nullable: true })
  skills?: string;

  @Column("longtext")
  project_location: string;

  @Column("int", { transformer: amountTransformer })
  project_budget: number;

  @Column({ type: "datetime" })
  start_date: Date;

  @Column({ type: "datetime", nullable: true })
  accepted_at?: Date;

  @Column({ type: "datetime" })
  end_date: Date;

  /* ---------------- FILES ---------------- */
  @Column({
    type: "longtext",
    nullable: true,
    transformer: jsonTransformer,
  })
  project_files?: Record<string, any>[];

  /* ---------------- MILESTONES ---------------- */
  @Column({
    type: "longtext",
    nullable: true,
    transformer: jsonTransformer,
  })
  milestones?: JobPostingMilestone[];

  /* ---------------- RELATIONS ---------------- */
  @Index()
  @ManyToOne(() => UserEntity, (user) => user.posted_jobs, { nullable: false })
  @JoinColumn({ name: "sender_id" })
  sender: UserEntity;

  @OneToMany(
    () => JobPostingApplicationEntity,
    (applications) => applications.job_posting,
  )
  applications: JobPostingApplicationEntity[];

  @OneToMany(() => TransactionEntity, (transaction) => transaction.job_posting)
  transactions: TransactionEntity[];

  /* ---------------- TIMESTAMPS ---------------- */
  @CreateDateColumn({ type: "datetime" })
  created_at: Date;

  @UpdateDateColumn({ type: "datetime" })
  updated_at: Date;

  @DeleteDateColumn({ type: "datetime", nullable: true })
  deleted_at?: Date;
}
