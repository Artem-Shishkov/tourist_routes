import { Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { RequestUser } from '../auth/jwt-payload.interface.js';
import { FavoritesService } from './favorites.service.js';

@ApiTags('Избранное')
@ApiBearerAuth('JWT')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Мои избранные маршруты (карточки)' })
  list(@CurrentUser() user: RequestUser) {
    return this.favoritesService.list(user.id);
  }

  @Get('ids')
  @ApiOperation({ summary: 'Идентификаторы избранных маршрутов' })
  ids(@CurrentUser() user: RequestUser) {
    return this.favoritesService.ids(user.id);
  }

  @Post(':routeId')
  @ApiOperation({ summary: 'Добавить маршрут в избранное' })
  add(@CurrentUser() user: RequestUser, @Param('routeId', ParseIntPipe) routeId: number) {
    return this.favoritesService.add(user.id, routeId);
  }

  @Delete(':routeId')
  @ApiOperation({ summary: 'Убрать маршрут из избранного' })
  remove(@CurrentUser() user: RequestUser, @Param('routeId', ParseIntPipe) routeId: number) {
    return this.favoritesService.remove(user.id, routeId);
  }
}