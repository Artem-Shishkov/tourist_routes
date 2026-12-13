import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Region } from '../database/entities/region.entity.js';
import { Route } from '../database/entities/route.entity.js';
import { CreateRegionDto } from './dto/create-region.dto.js';
import { UpdateRegionDto } from './dto/update-region.dto.js';

@Injectable()
export class RegionsService {
  constructor(
    @InjectRepository(Region)
    private readonly regionsRepository: Repository<Region>,
    @InjectRepository(Route)
    private readonly routesRepository: Repository<Route>,
  ) {}

  findAll(): Promise<Region[]> {
    return this.regionsRepository.find({ order: { name: 'ASC' } });
  }

  async create(dto: CreateRegionDto): Promise<Region> {
    const existing = await this.regionsRepository.findOne({ where: { name: dto.name } });
    if (existing) {
      throw new ConflictException('Регион с таким названием уже существует');
    }
    return this.regionsRepository.save(this.regionsRepository.create(dto));
  }

  async update(id: number, dto: UpdateRegionDto): Promise<Region> {
    const region = await this.findOne(id);
    if (dto.name !== undefined) {
      const duplicate = await this.regionsRepository.findOne({ where: { name: dto.name } });
      if (duplicate && duplicate.id !== id) {
        throw new ConflictException('Регион с таким названием уже существует');
      }
    }
    Object.assign(region, dto);
    return this.regionsRepository.save(region);
  }

  async remove(id: number): Promise<{ deleted: boolean; id: number }> {
    const region = await this.findOne(id);
    const routesCount = await this.routesRepository.count({ where: { region: { id } } });
    if (routesCount > 0) {
      throw new BadRequestException('Нельзя удалить регион: к нему привязаны маршруты');
    }
    await this.regionsRepository.remove(region);
    return { deleted: true, id };
  }

  private async findOne(id: number): Promise<Region> {
    const region = await this.regionsRepository.findOne({ where: { id } });
    if (!region) {
      throw new NotFoundException('Регион не найден');
    }
    return region;
  }
}