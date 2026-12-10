import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { Difficulty } from '../../database/enums/difficulty.enum.js';
import { RouteSortBy, SortOrder } from './route-sort.enum.js';

export class QueryRoutesDto {
  @IsOptional()
  @IsString({ message: 'Поиск должен быть строкой' })
  @MaxLength(100, { message: 'Строка поиска не длиннее 100 символов' })
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'regionId — целое число' })
  @Min(1, { message: 'regionId должен быть положительным' })
  regionId?: number;

  @IsOptional()
  @IsEnum(Difficulty, { message: 'Сложность: easy, medium или hard' })
  difficulty?: Difficulty;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'durationFrom — целое число часов' })
  @Min(1, { message: 'durationFrom минимум 1' })
  durationFrom?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'durationTo — целое число часов' })
  @Min(1, { message: 'durationTo минимум 1' })
  durationTo?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page — целое число' })
  @Min(1, { message: 'page минимум 1' })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit — целое число' })
  @Min(1, { message: 'limit минимум 1' })
  @Max(50, { message: 'limit не более 50' })
  limit: number = 10;

  @IsOptional()
  @IsEnum(RouteSortBy, { message: 'sortBy: createdAt, durationHours или title' })
  sortBy: RouteSortBy = RouteSortBy.CREATED_AT;

  @IsOptional()
  @IsEnum(SortOrder, { message: 'sortOrder: ASC или DESC' })
  sortOrder: SortOrder = SortOrder.DESC;
}