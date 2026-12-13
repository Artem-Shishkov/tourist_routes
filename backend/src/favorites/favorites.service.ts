import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from '../database/entities/favorite.entity.js';
import { Route } from '../database/entities/route.entity.js';
import { RouteStatus } from '../database/enums/route-status.enum.js';
import { RoutesService } from '../routes/routes.service.js';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoritesRepository: Repository<Favorite>,
    @InjectRepository(Route)
    private readonly routesRepository: Repository<Route>,
    private readonly routesService: RoutesService,
  ) {}

  async list(userId: number) {
    const favs = await this.favoritesRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
    return this.routesService.cardsFor(favs.map((f) => f.routeId));
  }

  async ids(userId: number): Promise<number[]> {
    const favs = await this.favoritesRepository.find({ where: { user: { id: userId } } });
    return favs.map((f) => f.routeId);
  }

  async add(userId: number, routeId: number) {
    const route = await this.routesRepository.findOne({
      where: { id: routeId, status: RouteStatus.PUBLISHED },
    });
    if (!route) {
      throw new NotFoundException('Маршрут не найден');
    }
    const existing = await this.favoritesRepository.findOne({ where: { userId, routeId } });
    if (existing) {
      throw new ConflictException('Маршрут уже в избранном');
    }
    await this.favoritesRepository.save(this.favoritesRepository.create({ userId, routeId }));
    return { added: true, routeId };
  }

  async remove(userId: number, routeId: number) {
    const existing = await this.favoritesRepository.findOne({ where: { userId, routeId } });
    if (!existing) {
      throw new NotFoundException('Маршрута нет в избранном');
    }
    await this.favoritesRepository.remove(existing);
    return { deleted: true, routeId };
  }
}