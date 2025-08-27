/* eslint-disable prettier/prettier */
import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    OneToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "clients" })
export class ClientEntity {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column("longtext")
    firstname: string;

    @Column("longtext")
    lastname: string;

    @Column("longtext")
    phone_number: string;

    @Column("longtext")
    country: string;

    @Column("longtext")
    profile_picture: string;

    // Internally stores string, exposed as string[]
    @Column("longtext", { name: "contractor_preference" })
    private _contractor_preference: string;

    @Column("longtext", { name: "worker_preference" })
    private _worker_preference: string;

    @OneToOne(() => UserEntity, (user) => user.client_profile)
    user: UserEntity;

    @CreateDateColumn()
    created_at: string;

    @DeleteDateColumn()
    deleted_at: string;

    @UpdateDateColumn()
    updated_at: string;

    // Getter/Setter for contractor_preference
    get contractor_preference(): string[] {
        return this._contractor_preference
            ? this._contractor_preference.split(",").map((v) => v.trim())
            : [];
    }

    set contractor_preference(value: string[]) {
        this._contractor_preference = value.join(",");
    }

    // Getter/Setter for worker_preference
    get worker_preference(): string[] {
        return this._worker_preference
            ? this._worker_preference.split(",").map((v) => v.trim())
            : [];
    }

    set worker_preference(value: string[]) {
        this._worker_preference = value.join(",");
    }
}
