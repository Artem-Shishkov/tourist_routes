import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { compare, hash } from 'bcryptjs';
import { User } from '../database/entities/user.entity.js';
import { UserRole } from '../database/enums/user-role.enum.js';

export interface NewUserData {
  email: string;
  name: string;
  role: UserRole;
  password: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async create(data: NewUserData): Promise<User> {
    const existing = await this.findByEmail(data.email);
    if (existing) {
      throw new ConflictException('Пользователь с такой почтой уже зарегистрирован');
    }
    const passwordHash = await hash(data.password, 10);
    const user = this.usersRepository.create({
      email: data.email,
      name: data.name,
      role: data.role,
      passwordHash,
    });
    return this.usersRepository.save(user);
  }

  async verifyPassword(user: User, password: string): Promise<boolean> {
    return compare(password, user.passwordHash);
  }
}