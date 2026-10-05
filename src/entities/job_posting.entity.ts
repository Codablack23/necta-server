/* eslint-disable prettier/prettier */
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { JobOfferPaymentType, JobPostingStatus } from 'src/types/offers.types';
import { amountTransformer, TransactionEntity } from './transactions.entity';
import { JobPostingApplicationEntity } from './job_posting_application.entity';
import { ProjectFileEntity } from './project_files.entity';
import { JobPostSkillEntity } from './job_post_skills.entity';
import { JobLocationEntity } from './job_location.entity';
import { MilestoneEntity } from './milestones.entity';
import { JobOffersEntity } from './offers.entity';

@Entity({ name: 'job_posting' })
export class JobPostingEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('longtext')
  project_title: string;

  @Column('longtext')
  target: string;

  @Column('bigint', { transformer: amountTransformer })
  service_fee: number;

  @Index()
  @Column({
    type: 'enum',
    enum: JobPostingStatus,
    default: JobPostingStatus.OPEN,
  })
  status: JobPostingStatus;

  @Column({
    type: 'enum',
    enum: JobOfferPaymentType,
  })
  payment_type: JobOfferPaymentType;

  @Column('longtext')
  project_description: string;

  @OneToMany(() => JobPostSkillEntity, (skill) => skill.job_post)
  skills?: JobPostSkillEntity[];

  @Column('longtext')
  project_location: string;

  @OneToOne(() => JobLocationEntity, (location) => location.job_offer)
  @JoinColumn()
  location: JobLocationEntity;

  @Column('int', { transformer: amountTransformer })
  project_budget: number;

  @Column({ type: 'datetime' })
  start_date: Date;

  @Column({ type: 'datetime', nullable: true })
  accepted_at?: Date;

  @Column({ type: 'datetime' })
  end_date: Date;

  /* ---------------- FILES ---------------- */
  @OneToMany(() => ProjectFileEntity, (file) => file.job_post)
  project_files: ProjectFileEntity[];

  /* ---------------- MILESTONES ---------------- */
  @OneToMany(() => MilestoneEntity, (milestone) => milestone.job_post)
  milestones: MilestoneEntity[];

  /* ---------------- RELATIONS ---------------- */
  @Index()
  @ManyToOne(() => UserEntity, (user) => user.posted_jobs, { nullable: false })
  @JoinColumn({ name: 'sender_id' })
  sender: UserEntity;

  @OneToOne(() => JobOffersEntity, (jobOffer) => jobOffer.job_posting)
  job_offer?: JobOffersEntity;

  @OneToMany(
    () => JobPostingApplicationEntity,
    (applications) => applications.job_posting,
  )
  applications: JobPostingApplicationEntity[];

  @OneToMany(() => TransactionEntity, (transaction) => transaction.job_posting)
  transactions: TransactionEntity[];

  /* ---------------- TIMESTAMPS ---------------- */
  @CreateDateColumn({ type: 'datetime' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'datetime', nullable: true })
  deleted_at?: Date;
}
