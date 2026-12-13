import { Type } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CreateReviewDto {
  @Type(() => Number)
  @IsInt({ message: 'Рейтинг — целое число от 1 до 5' })
  @Min(1, { message: 'Рейтинг от 1 до 5' })
  @Max(5, { message: 'Рейтинг от 1 до 5' })
  rating: number;

  @IsString({ message: 'Текст отзыва должен быть строкой' })
  @MinLength(10, { message: 'Отзыв не короче 10 символов' })
  @MaxLength(2000, { message: 'Отзыв не длиннее 2000 символов' })
  text: string;
}