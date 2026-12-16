import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Check
} from 'typeorm';
import { UserRole } from '../enums/user-role.enum.js';

@Entity('users')
@Check('users_role_check', "role IN ('tourist','author')")
@Check('users_name_check', 'char_length(name) >= 2')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.TOURIST })
  role: UserRole;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}