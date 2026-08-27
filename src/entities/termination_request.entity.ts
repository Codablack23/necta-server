/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { UserEntity } from "./user.entity";
import { JobOffersEntity } from "./offers.entity";

export enum TerminationStatus {
  ACCEPTED = "ACCEPTED",
  PENDING = "PENDING",
  REJECTED = "REJECTED",
}

@Entity({ name: "termination_requests" })
export class TerminationRequestEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "enum",
    enum: TerminationStatus,
    default: TerminationStatus.PENDING,
  })
  status: TerminationStatus;

  @Column("longtext")
  reason: string;
  
  @Column("longtext",{nullable:true})
  comment?: string;

  // The user who initiated the termination
  @ManyToOne(() => UserEntity, (user) => user.termination_requests, {
    eager: true,
  })
  @JoinColumn({ name: "sender_id" })
  sender: UserEntity;

  // Relationship to the job offer being terminated
  @OneToOne(() => JobOffersEntity, (jobOffer) => jobOffer.termination_request, {
    onDelete: "CASCADE",
    nullable: true,
    eager: true,
  })
  @JoinColumn()
  job_offer?: JobOffersEntity;

  @CreateDateColumn()
  created_at: string;

  @UpdateDateColumn()
  updated_at: string;

  @DeleteDateColumn()
  deleted_at: string;
}
