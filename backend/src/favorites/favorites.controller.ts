import { Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { RequestUser } from '../auth/jwt-payload.interface.js';
import { FavoritesService } from './favorites.service.js';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.favoritesService.list(user.id);
  }

  @Get('ids')
  ids(@CurrentUser() user: RequestUser) {
    return this.favoritesService.ids(user.id);
  }

  @Post(':routeId')
  add(@CurrentUser() user: RequestUser, @Param('routeId', ParseIntPipe) routeId: number) {
    return this.favoritesService.add(user.id, routeId);
  }

  @Delete(':routeId')
  remove(@CurrentUser() user: RequestUser, @Param('routeId', ParseIntPipe) routeId: number) {
    return this.favoritesService.remove(user.id, routeId);
  }
}