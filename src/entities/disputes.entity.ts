/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */

import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { IssueEntity } from "./issues.entity";
import { UserEntity } from "./user.entity";
import { JobOffersEntity } from "./offers.entity";
// import { JobOfferStatus } from "src/types/offers.types";
import { JobOffer } from '../job-offers/entities/job-offer.entity';

@Entity({ name: "disputes" })
export class DisputeEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @OneToOne(() => IssueEntity, (issue) => issue.dispute)
    issue: IssueEntity[];

    @ManyToOne(() => UserEntity, (user) => user.sent_disputes)
    @JoinColumn()
    sender: UserEntity;

    @ManyToOne(() => UserEntity, (user) => user.received_disputes)
    @JoinColumn()
    receiver: UserEntity;

    @ManyToOne(() => JobOffersEntity, (jobOffer) => jobOffer.disputes)
    @JoinColumn()
    job_offer: JobOffersEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;
}
