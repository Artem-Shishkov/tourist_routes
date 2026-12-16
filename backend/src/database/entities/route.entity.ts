import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Check
} from 'typeorm';
import { Difficulty } from '../enums/difficulty.enum.js';
import { RouteStatus } from '../enums/route-status.enum.js';
import { User } from './user.entity.js';
import { Region } from './region.entity.js';

@Entity('routes')
@Check('routes_distance_check', 'distance_km IS NULL OR distance_km >= 0')
@Check('routes_dates_check', 'created_at <= updated_at')
@Check('routes_status_check', "status IN ('draft','published')")
@Check('routes_difficulty_check', "difficulty IN ('easy','medium','hard')")
@Check('routes_title_check', 'char_length(title) >= 3')
export class Route {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: Difficulty })
  difficulty: Difficulty;

  @Column({ name: 'duration_hours', type: 'int' })
  durationHours: number;

  @Column({ name: 'distance_km', type: 'double precision', nullable: true })
  distanceKm: number | null;

  @Column({ type: 'enum', enum: RouteStatus, default: RouteStatus.DRAFT })
  status: RouteStatus;

  @Column({ name: 'cover_image', type: 'varchar', nullable: true })
  coverImage: string | null;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'author_id' })
  author: User;

  @ManyToOne(() => Region, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'region_id' })
  region: Region;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}