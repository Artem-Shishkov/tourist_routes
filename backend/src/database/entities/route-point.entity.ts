import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Check } from 'typeorm';
import { Route } from './route.entity.js';

@Entity('route_points')
@Check('route_points_order_check', 'order_index >= 1')
@Check('route_points_lat_check', 'lat IS NULL OR (lat >= -90 AND lat <= 90)')
@Check('route_points_lng_check', 'lng IS NULL OR (lng >= -180 AND lng <= 180)')
export class RoutePoint {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Route, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'route_id' })
  route: Route;

  @Column({ name: 'order_index', type: 'int' })
  orderIndex: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'varchar', nullable: true })
  image: string | null;

  @Column({ type: 'double precision', nullable: true })
  lat: number | null;

  @Column({ type: 'double precision', nullable: true })
  lng: number | null;
}