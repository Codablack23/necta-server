import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { amountTransformer } from './payment.entity';
import { UserEntity } from './user.entity';

export enum EarningSource {
  JOB_OFFER = 'JOB_OFFER',
  REFUND = 'REFUND',
  BONUS = 'BONUS',
  REFERRAL = 'REFERRAL',
}

@Entity('earnings')
@Index(['source', 'source_id'])
export class EarningEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, (user) => user.earnings, {
    cascade: true,
  })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({
    type: 'bigint',
    transformer: amountTransformer,
  })
  amount: number;

  @Column({
    type: 'enum',
    enum: EarningSource,
  })
  source: EarningSource;

  @Column({
    name: 'source_id',
    type: 'varchar',
    length: 36,
  })
  source_id: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  title: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description?: string;

  @CreateDateColumn({
    name: 'created_at',
  })
  created_at: Date;
}
