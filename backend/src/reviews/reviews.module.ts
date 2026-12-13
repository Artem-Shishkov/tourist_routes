import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from '../database/entities/review.entity.js';
import { Route } from '../database/entities/route.entity.js';
import { ReviewsController } from './reviews.controller.js';
import { ReviewsService } from './reviews.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Review, Route])],
  controllers: [ReviewsController],
  providers: [ReviewsService],
})
export class ReviewsModule {}