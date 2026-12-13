import { Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePointDto {
  @Type(() => Number)
  @IsInt({ message: 'Порядковый номер — целое число' })
  @Min(1, { message: 'Порядковый номер минимум 1' })
  orderIndex: number;

  @IsString({ message: 'Название точки должно быть строкой' })
  @MinLength(3, { message: 'Название точки не короче 3 символов' })
  title: string;

  @IsString({ message: 'Описание точки должно быть строкой' })
  @MinLength(5, { message: 'Описание точки не короче 5 символов' })
  description: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Широта должна быть числом' })
  @Min(-90, { message: 'Широта от -90 до 90' })
  @Max(90, { message: 'Широта от -90 до 90' })
  lat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Долгота должна быть числом' })
  @Min(-180, { message: 'Долгота от -180 до 180' })
  @Max(180, { message: 'Долгота от -180 до 180' })
  lng?: number;

  @IsOptional()
  @IsString({ message: 'Фото точки должно быть строкой (URL)' })
  @MaxLength(300, { message: 'URL фото не длиннее 300 символов' })
  image?: string;
}