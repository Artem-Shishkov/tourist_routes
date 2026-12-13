import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Region } from '../database/entities/region.entity.js';
import { Review } from '../database/entities/review.entity.js';
import { Route } from '../database/entities/route.entity.js';
import { RoutePoint } from '../database/entities/route-point.entity.js';
import { RouteStatus } from '../database/enums/route-status.enum.js';
import { CreatePointDto } from './dto/create-point.dto.js';
import { CreateRouteDto } from './dto/create-route.dto.js';
import { QueryRoutesDto } from './dto/query-routes.dto.js';
import { RouteSortBy } from './dto/route-sort.enum.js';
import { UpdatePointDto } from './dto/update-point.dto.js';
import { UpdateRouteDto } from './dto/update-route.dto.js';

@Injectable()
export class RoutesService {
  constructor(
    @InjectRepository(Route)
    private readonly routesRepository: Repository<Route>,
    @InjectRepository(RoutePoint)
    private readonly pointsRepository: Repository<RoutePoint>,
    @InjectRepository(Region)
    private readonly regionsRepository: Repository<Region>,
    @InjectRepository(Review)
    private readonly reviewsRepository: Repository<Review>,
  ) {}

  async create(userId: number, dto: CreateRouteDto): Promise<Route> {
    await this.ensureRegionExists(dto.regionId);
    const route = this.routesRepository.create({
      title: dto.title,
      description: dto.description,
      difficulty: dto.difficulty,
      durationHours: dto.durationHours,
      distanceKm: dto.distanceKm ?? null,
      coverImage: dto.coverImage ?? null,
      status: RouteStatus.DRAFT,
      author: { id: userId },
      region: { id: dto.regionId },
    });
    return this.routesRepository.save(route);
  }

  async findCatalog(query: QueryRoutesDto) {
    const {
      search,
      regionId,
      difficulty,
      durationFrom,
      durationTo,
      page,
      limit,
      sortBy,
      sortOrder,
    } = query;

    if (durationFrom !== undefined && durationTo !== undefined && durationFrom > durationTo) {
      throw new BadRequestException('Диапазон длительности задан неверно');
    }

    const qb = this.routesRepository
      .createQueryBuilder('route')
      .leftJoinAndSelect('route.region', 'region')
      .leftJoinAndSelect('route.author', 'author')
      .where('route.status = :status', { status: RouteStatus.PUBLISHED });

    if (regionId !== undefined) qb.andWhere('region.id = :regionId', { regionId });
    if (difficulty !== undefined) qb.andWhere('route.difficulty = :difficulty', { difficulty });
    if (durationFrom !== undefined) qb.andWhere('route.durationHours >= :durationFrom', { durationFrom });
    if (durationTo !== undefined) qb.andWhere('route.durationHours <= :durationTo', { durationTo });
    if (search !== undefined && search.trim() !== '') {
      qb.andWhere('(route.title ILIKE :search OR route.description ILIKE :search)', {
        search: `%${search.trim()}%`,
      });
    }

    const sortColumns: Record<RouteSortBy, string> = {
      [RouteSortBy.CREATED_AT]: 'route.createdAt',
      [RouteSortBy.DURATION]: 'route.durationHours',
      [RouteSortBy.TITLE]: 'route.title',
    };
    qb.orderBy(sortColumns[sortBy], sortOrder);

    const total = await qb.getCount();
    const items = await qb.skip((page - 1) * limit).take(limit).getMany();
    const data = await Promise.all(items.map((r) => this.card(r)));

    return { data, meta: { total, page, limit, pageCount: Math.ceil(total / limit) } };
  }

  async findMy(userId: number): Promise<Route[]> {
    return this.routesRepository.find({
      where: { author: { id: userId } },
      relations: { region: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOnePublished(id: number) {
    const route = await this.routesRepository.findOne({
      where: { id, status: RouteStatus.PUBLISHED },
      relations: { region: true, author: true },
    });
    if (!route) {
      throw new NotFoundException('Маршрут не найден');
    }
    return { ...(await this.withPoints(route)), ...(await this.ratingFor(route.id)) };
  }

  async findMyOne(id: number, userId: number) {
    const owned = await this.findOwned(id, userId);
    const route = await this.routesRepository.findOne({
      where: { id: owned.id },
      relations: { region: true, author: true },
    });
    return { ...(await this.withPoints(route as Route)), ...(await this.ratingFor(owned.id)) };
  }

  async update(id: number, userId: number, dto: UpdateRouteDto): Promise<Route> {
    const route = await this.findOwned(id, userId);
    const { regionId, ...rest } = dto;
    if (regionId !== undefined) {
      await this.ensureRegionExists(regionId);
      route.region = { id: regionId } as Region;
    }
    Object.assign(route, this.definedOnly(rest));
    return this.routesRepository.save(route);
  }

  async remove(id: number, userId: number): Promise<{ deleted: boolean; id: number }> {
    const route = await this.findOwned(id, userId);
    await this.routesRepository.remove(route);
    return { deleted: true, id };
  }

  async publish(id: number, userId: number): Promise<Route> {
    const route = await this.findOwned(id, userId);
    const pointsCount = await this.pointsRepository.count({ where: { route: { id: route.id } } });
    if (pointsCount === 0) {
      throw new BadRequestException('Нельзя опубликовать маршрут без точек');
    }
    route.status = RouteStatus.PUBLISHED;
    return this.routesRepository.save(route);
  }

  async unpublish(id: number, userId: number): Promise<Route> {
    const route = await this.findOwned(id, userId);
    route.status = RouteStatus.DRAFT;
    return this.routesRepository.save(route);
  }

  async addPoint(routeId: number, userId: number, dto: CreatePointDto): Promise<RoutePoint> {
    const route = await this.findOwned(routeId, userId);
    const point = this.pointsRepository.create({
      orderIndex: dto.orderIndex,
      title: dto.title,
      description: dto.description,
      image: dto.image ?? null,
      lat: dto.lat ?? null,
      lng: dto.lng ?? null,
      route: { id: route.id },
    });
    return this.pointsRepository.save(point);
  }

  async updatePoint(
    routeId: number,
    pointId: number,
    userId: number,
    dto: UpdatePointDto,
  ): Promise<RoutePoint> {
    await this.findOwned(routeId, userId);
    const point = await this.pointsRepository.findOne({
      where: { id: pointId, route: { id: routeId } },
    });
    if (!point) {
      throw new NotFoundException('Точка маршрута не найдена');
    }
    Object.assign(point, this.definedOnly(dto));
    return this.pointsRepository.save(point);
  }

  async removePoint(
    routeId: number,
    pointId: number,
    userId: number,
  ): Promise<{ deleted: boolean; id: number }> {
    await this.findOwned(routeId, userId);
    const point = await this.pointsRepository.findOne({
      where: { id: pointId, route: { id: routeId } },
    });
    if (!point) {
      throw new NotFoundException('Точка маршрута не найдена');
    }
    await this.pointsRepository.remove(point);
    return { deleted: true, id: pointId };
  }

  async cardsFor(ids: number[]) {
    if (!ids.length) return [];
    const routes = await this.routesRepository.find({
      where: { id: In(ids), status: RouteStatus.PUBLISHED },
      relations: { region: true, author: true },
    });
    const byId = new Map(routes.map((r) => [r.id, r]));
    const ordered = ids.map((id) => byId.get(id)).filter((r): r is Route => !!r);
    return Promise.all(ordered.map((r) => this.card(r)));
  }

  private async card(route: Route) {
    const [pointsCount, rating] = await Promise.all([
      this.pointsRepository.count({ where: { route: { id: route.id } } }),
      this.ratingFor(route.id),
    ]);
    return {
      id: route.id,
      title: route.title,
      description: route.description,
      difficulty: route.difficulty,
      durationHours: route.durationHours,
      distanceKm: route.distanceKm,
      coverImage: route.coverImage,
      createdAt: route.createdAt,
      region: { id: route.region.id, name: route.region.name },
      author: { id: route.author.id, name: route.author.name },
      pointsCount,
      ...rating,
    };
  }

  private async ratingFor(routeId: number): Promise<{ avgRating: number | null; reviewsCount: number }> {
    const raw = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'avg')
      .addSelect('COUNT(review.id)', 'cnt')
      .where('review.route_id = :routeId', { routeId })
      .getRawOne<{ avg: string | null; cnt: string }>();
    return {
      avgRating: raw?.avg != null ? Number(Number(raw.avg).toFixed(2)) : null,
      reviewsCount: Number(raw?.cnt ?? 0),
    };
  }

  private async findOwned(id: number, userId: number): Promise<Route> {
    const route = await this.routesRepository.findOne({
      where: { id },
      relations: { author: true },
    });
    if (!route) {
      throw new NotFoundException('Маршрут не найден');
    }
    if (route.author.id !== userId) {
      throw new ForbiddenException('Вы не автор этого маршрута');
    }
    return route;
  }

  private async ensureRegionExists(regionId: number): Promise<void> {
    const region = await this.regionsRepository.findOne({ where: { id: regionId } });
    if (!region) {
      throw new BadRequestException('Регион не найден');
    }
  }

  private async withPoints(route: Route) {
    const points = await this.pointsRepository.find({
      where: { route: { id: route.id } },
      order: { orderIndex: 'ASC' },
    });
    const { author, ...rest } = route;
    return { ...rest, author: { id: author.id, name: author.name }, points };
  }

  private definedOnly<T extends object>(obj: T): Partial<T> {
    return Object.fromEntries(
      Object.entries(obj).filter(([, value]) => value !== undefined),
    ) as Partial<T>;
  }
}