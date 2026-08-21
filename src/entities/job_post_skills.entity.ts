/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { JobPostingEntity } from "./job_posting.entity";

@Entity({ name: "job_post_skills" })
export class JobPostSkillEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("longtext")
  name: string;

  @ManyToOne(
    () => JobPostingEntity,
    (jobPost) => jobPost.skills,
    {
      onDelete: "CASCADE",
    },
  )
  @JoinColumn()
  job_post: JobPostingEntity;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updated_at: Date;
}