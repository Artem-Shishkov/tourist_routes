import { UserRole } from '../database/enums/user-role.enum.js';

export interface JwtPayload {
  sub: number;
  email: string;
  role: UserRole;
}

export interface RequestUser {
  id: number;
  email: string;
  role: UserRole;
}