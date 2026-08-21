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
import { ServiceProviderEntity } from "./service_providers.entity";

@Entity({ name: "service_provider_skills" })
export class ServiceProviderSkillEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column("longtext")
  name: string;

  @ManyToOne(
    () => ServiceProviderEntity,
    (serviceProvider) => serviceProvider.skills,
    {
      onDelete: "CASCADE",
    },
  )
  @JoinColumn()
  service_provider: ServiceProviderEntity;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updated_at: Date;
}