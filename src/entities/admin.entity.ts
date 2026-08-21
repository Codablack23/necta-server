/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    OneToMany,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";
import { UserEntity } from "./user.entity";
import { AdminRole } from "src/types";
import { AdminPermissionEntity } from "./permissions.entity";

@Entity({ name: "admins" })
export class AdminProfileEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({type:"enum",enum:AdminRole})
    role:AdminRole

    @OneToOne(() => UserEntity, (user) => user.admin_profile)
    user: UserEntity

    @OneToMany(() => AdminPermissionEntity, (permissions) => permissions.admin)
    permissions: AdminPermissionEntity[];

    @CreateDateColumn()
    created_at: string

    @DeleteDateColumn()
    deleted_at: string

    @UpdateDateColumn()
    updated_at: string
}