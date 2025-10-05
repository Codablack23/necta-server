import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity({ name: 'user_locations' })
export class UserLocationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('float')
  latitude: number;

  @Column('float')
  longitude: number;

  @Column({ type: 'float', nullable: true })
  accuracy?: number; // in meters

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  captured_at: Date;

  @Column({ nullable: true })
  place_id?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  city?: string;

  @Column({ nullable: true })
  country?: string;

  @OneToOne(() => UserEntity, (user) => user.location)
  @JoinColumn()
  user: UserEntity;
}
