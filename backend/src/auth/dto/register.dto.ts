import { IsEmail, IsEnum, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../database/enums/user-role.enum.js';

export class RegisterDto {
  @IsEmail({}, { message: 'Некорректный email' })
  email: string;

  @IsString({ message: 'Пароль должен быть строкой' })
  @MinLength(6, { message: 'Пароль должен быть не короче 6 символов' })
  password: string;

  @IsString({ message: 'Имя должно быть строкой' })
  @MinLength(2, { message: 'Имя должно быть не короче 2 символов' })
  name: string;

  @IsEnum(UserRole, { message: 'Допустимые роли: tourist, author' })
  role: UserRole;
}