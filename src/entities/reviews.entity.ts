/* eslint-disable prettier/prettier */
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "worker_reviews" })
export class WorkerReviews {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("int")
    rating: number

    @Column("longtext")
    comment: string

    @ManyToOne(() => UserEntity, (user) => user.sent_reviews)
    @JoinColumn()
    sender: UserEntity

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