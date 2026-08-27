/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { ProfessionalLicenseEntity } from './license.entity';
import { ServiceProviderSkillEntity } from './service_provider_skill.entity';
import { PastJobEntity } from './past_jobs.entity';
import { JobOffersEntity } from './offers.entity';
import { JobPostingApplicationEntity } from './job_posting_application.entity';

export enum ServiceProviderType {
  WORKER = 'WORKER',
  PROFESSIONAL = 'PROFESSIONAL',
}

export const serviceProviderTypes = Object.values(ServiceProviderType)

@Entity({ name: 'service_providers' })
export class ServiceProviderEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'enum',
    enum: ServiceProviderType,
  })
  type: ServiceProviderType;

  @Column('text', { nullable: true })
  expertise?: string;

  @Column('longtext', { nullable: true })
  description?: string;

  @Column('longtext', { nullable: true })
  banner?: string;

  @OneToMany(
    () => ServiceProviderSkillEntity,
    (skill) => skill.service_provider,
    {
      cascade: true,
    },
  )
  skills: ServiceProviderSkillEntity[];

  @OneToMany(
    () => ProfessionalLicenseEntity,
    (license) => license.service_provider,
    {
      cascade: true,
    },
  )
  licenses: ProfessionalLicenseEntity[];

  @OneToMany(() => PastJobEntity, (jobs) => jobs.service_provider, {
    nullable: true,
  })
  @JoinColumn()
  jobs: PastJobEntity[];
  
  @OneToMany(() => JobPostingApplicationEntity, (jobs) => jobs.applicant, {
    nullable: true,
  })
  @JoinColumn()
  applications: JobPostingApplicationEntity[];

  @OneToOne(() => UserEntity, (user) => user.service_provider)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
  
  @OneToOne(() => JobOffersEntity, (jobOffer) => jobOffer.service_provider)
  @JoinColumn()
  job_offer: JobOffersEntity;

  @CreateDateColumn({ name: 'created_at' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updated_at: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deleted_at?: Date;
}
