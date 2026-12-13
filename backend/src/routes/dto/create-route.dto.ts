import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Difficulty } from '../../database/enums/difficulty.enum.js';

export class CreateRouteDto {
  @IsString({ message: 'Название должно быть строкой' })
  @MinLength(3, { message: 'Название не короче 3 символов' })
  @MaxLength(200, { message: 'Название не длиннее 200 символов' })
  title: string;

  @IsString({ message: 'Описание должно быть строкой' })
  @MinLength(10, { message: 'Описание не короче 10 символов' })
  description: string;

  @IsEnum(Difficulty, { message: 'Сложность: easy, medium или hard' })
  difficulty: Difficulty;

  @Type(() => Number)
  @IsInt({ message: 'Длительность — целое число часов' })
  @Min(1, { message: 'Длительность минимум 1 час' })
  @Max(2000, { message: 'Длительность не более 2000 часов' })
  durationHours: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Дистанция должна быть числом' })
  @Min(0, { message: 'Дистанция не может быть отрицательной' })
  distanceKm?: number;

  @Type(() => Number)
  @IsInt({ message: 'regionId — целое число' })
  @Min(1, { message: 'regionId должен быть положительным' })
  regionId: number;

  @IsOptional()
  @IsString({ message: 'Обложка должна быть строкой (URL)' })
  @MaxLength(300, { message: 'URL обложки не длиннее 300 символов' })
  coverImage?: string;
}