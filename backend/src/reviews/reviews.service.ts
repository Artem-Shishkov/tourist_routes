import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { RequestUser } from '../auth/jwt-payload.interface.js';
import { Review } from '../database/entities/review.entity.js';
import { Route } from '../database/entities/route.entity.js';
import { RouteStatus } from '../database/enums/route-status.enum.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewsRepository: Repository<Review>,
    @InjectRepository(Route)
    private readonly routesRepository: Repository<Route>,
  ) {}

  async list(routeId: number) {
    await this.ensurePublished(routeId);
    const reviews = await this.reviewsRepository.find({
      where: { route: { id: routeId } },
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
    return reviews.map((r) => this.view(r));
  }

  async create(routeId: number, user: RequestUser, dto: CreateReviewDto) {
    const route = await this.ensurePublished(routeId);
    if (route.author.id === user.id) {
      throw new BadRequestException('Нельзя оставить отзыв на свой маршрут');
    }
    const existing = await this.reviewsRepository.findOne({
      where: { route: { id: routeId }, user: { id: user.id } },
    });
    if (existing) {
      throw new ConflictException('Вы уже оставляли отзыв на этот маршрут');
    }
    const saved = await this.reviewsRepository.save(
      this.reviewsRepository.create({
        rating: dto.rating,
        text: dto.text,
        route: { id: routeId },
        user: { id: user.id },
      }),
    );
    return this.view(await this.reload(saved.id));
  }

  async update(routeId: number, reviewId: number, user: RequestUser, dto: UpdateReviewDto) {
    const review = await this.findOwnedReview(routeId, reviewId, user);
    if (dto.rating !== undefined) review.rating = dto.rating;
    if (dto.text !== undefined) review.text = dto.text;
    return this.view(await this.reviewsRepository.save(review));
  }

  async remove(routeId: number, reviewId: number, user: RequestUser) {
    const review = await this.reviewsRepository.findOne({
      where: { id: reviewId, route: { id: routeId } },
      relations: { user: true, route: true },
    });
    if (!review) {
      throw new NotFoundException('Отзыв не найден');
    }
    const route = await this.routesRepository.findOne({
      where: { id: routeId },
      relations: { author: true },
    });
    const isReviewAuthor = review.user.id === user.id;
    const isRouteAuthor = !!route && route.author.id === user.id;
    if (!isReviewAuthor && !isRouteAuthor) {
      throw new ForbiddenException('Удалить отзыв может его автор или автор маршрута');
    }
    await this.reviewsRepository.remove(review);
    return { deleted: true, id: reviewId };
  }

  private async findOwnedReview(routeId: number, reviewId: number, user: RequestUser) {
    const review = await this.reviewsRepository.findOne({
      where: { id: reviewId, route: { id: routeId } },
      relations: { user: true },
    });
    if (!review) {
      throw new NotFoundException('Отзыв не найден');
    }
    if (review.user.id !== user.id) {
      throw new ForbiddenException('Вы не автор этого отзыва');
    }
    return review;
  }

  private async ensurePublished(routeId: number): Promise<Route> {
    const route = await this.routesRepository.findOne({
      where: { id: routeId },
      relations: { author: true },
    });
    if (!route || route.status !== RouteStatus.PUBLISHED) {
      throw new NotFoundException('Маршрут не найден');
    }
    return route;
  }

  private async reload(id: number): Promise<Review> {
    const review = await this.reviewsRepository.findOne({
      where: { id },
      relations: { user: true },
    });
    return review as Review;
  }

  private view(r: Review) {
    return {
      id: r.id,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt,
      user: { id: r.user.id, name: r.user.name },
    };
  }
}