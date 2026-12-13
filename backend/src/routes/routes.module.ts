import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Region } from '../database/entities/region.entity.js';
import { Review } from '../database/entities/review.entity.js';
import { Route } from '../database/entities/route.entity.js';
import { RoutePoint } from '../database/entities/route-point.entity.js';
import { RoutesController } from './routes.controller.js';
import { RoutesService } from './routes.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Route, RoutePoint, Region, Review])],
  controllers: [RoutesController],
  providers: [RoutesService],
  exports: [RoutesService],
})
export class RoutesModule {}