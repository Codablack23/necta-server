import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AdminPermissionAction, AdminPermissionModule } from 'src/types';
import { AdminProfileEntity } from './admin.entity';

@Entity({ name: 'admin_permissions' })
export class AdminPermissionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Module / namespace, e.g., 'users', 'subscriptions', 'reports' */
  @Column({ type: 'enum', enum: AdminPermissionModule })
  module: AdminPermissionModule;

  /** List of actions in this module, e.g., ['VIEW', 'EDIT', 'DELETE'] */
  @Column({
    type: 'simple-array', // stores as CSV: 'VIEW,EDIT,DELETE'
    nullable: false,
    default: '',
  })
  actions: AdminPermissionAction[];

  /** Optional human-readable description */
  @Column({ type: 'text', nullable: true })
  description?: string;

  /** Admin users who have this permission */
  @ManyToOne(() => AdminProfileEntity, (admin) => admin.permissions)
  @JoinColumn()
  admin: AdminProfileEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
