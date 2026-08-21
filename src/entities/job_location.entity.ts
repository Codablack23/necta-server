import { Column, Entity, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { JobOffersEntity } from './offers.entity';
import { JobPostingEntity } from './job_posting.entity';

@Entity('job_locations')
export class JobLocationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'place_id', type: 'varchar', length: 255 })
  place_id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text' })
  address: string;

  @OneToOne(() => JobOffersEntity, (jobOffer) => jobOffer.location, {
    nullable: true,
  })
  job_offer?: JobOffersEntity;

  @OneToOne(() => JobPostingEntity, (jobPosting) => jobPosting.location, {
    nullable: true,
  })
  job_posting?: JobPostingEntity;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 7,
  })
  latitude: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 7,
  })
  longitude: number;
}
