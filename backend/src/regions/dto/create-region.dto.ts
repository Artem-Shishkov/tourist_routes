import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRegionDto {
  @IsString({ message: 'Название региона должно быть строкой' })
  @MinLength(2, { message: 'Название региона не короче 2 символов' })
  @MaxLength(100, { message: 'Название региона не длиннее 100 символов' })
  name: string;
}