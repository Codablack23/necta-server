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
import {  JobOffersEntity } from "./offers.entity";
import { amountTransformer } from './transactions.entity';
import { MilestoneStatus } from "src/types";
import { JobPostingEntity } from "./job_posting.entity";


@Entity({ name: "job_offers_milestones" })
export class MilestoneEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("bigint",{transformer:amountTransformer})
    budget: number;

    @Column("longtext")
    description: string;

    @Column({type:"enum",enum:MilestoneStatus,default:MilestoneStatus.PENDING})
    status: MilestoneStatus;

    @Column("datetime",{nullable:true})
    paid_at?: Date;

    @Column("datetime",{nullable:true})
    completed_at?: Date;

    @Column("datetime")
    start_date: Date;

    @Column("datetime")
    end_date: Date;

    @ManyToOne(() => JobOffersEntity, (jobOffer) => jobOffer.milestones,{nullable:true})
    @JoinColumn()
    job_offer: JobOffersEntity;
    
    @ManyToOne(() => JobPostingEntity, (jobPost) => jobPost.milestones,{nullable:true})
    @JoinColumn()
    job_post: JobPostingEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
