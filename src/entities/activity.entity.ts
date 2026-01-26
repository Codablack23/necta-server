/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "activities" })
export class ActivityEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    description: string

    @OneToOne(() => UserEntity, (user) => user.activities)
    user: UserEntity

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}