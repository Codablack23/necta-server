/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { JobOffersEntity } from "./offers.entity";

@Entity({ name: "worker_reviews" })
export class WorkerReviews {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("int")
    rating: number

    @Column("longtext",{default:""})
    comment: string

    @ManyToOne(() => UserEntity, (user) => user.sent_reviews)
    @JoinColumn()
    sender: UserEntity

    @OneToOne(() => JobOffersEntity, (jobOffer) => jobOffer.review, {
        onDelete: 'SET NULL',
        nullable: true,
    })
    @JoinColumn({ name: 'job_offer_id' }) // review owns the foreign key
    job_offer?: JobOffersEntity;

    @ManyToOne(() => UserEntity, (user) => user.received_reviews)
    @JoinColumn()
    receiver: UserEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}