import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { RequestUser } from '../auth/jwt-payload.interface.js';
import { UserRole } from '../database/enums/user-role.enum.js';
import { CreatePointDto } from './dto/create-point.dto.js';
import { CreateRouteDto } from './dto/create-route.dto.js';
import { QueryRoutesDto } from './dto/query-routes.dto.js';
import { UpdatePointDto } from './dto/update-point.dto.js';
import { UpdateRouteDto } from './dto/update-route.dto.js';
import { RoutesService } from './routes.service.js';

@ApiTags('Маршруты и точки')
@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Get()
  @ApiOperation({ summary: 'Подбор маршрутов: поиск, фильтры, сортировка, пагинация (публично)' })
  findCatalog(@Query() query: QueryRoutesDto) {
    return this.routesService.findCatalog(query);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post()
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Создать маршрут (автор), статус draft' })
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateRouteDto) {
    return this.routesService.create(user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Get('my')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Мои маршруты со всеми статусами (автор)' })
  my(@CurrentUser() user: RequestUser) {
    return this.routesService.findMy(user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Get('my/:id')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Мой маршрут с точками (автор)' })
  myOne(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.findMyOne(id, user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Опубликованный маршрут с точками и рейтингом (публично)' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.routesService.findOnePublished(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Patch(':id')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Изменить маршрут (только автор)' })
  update(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRouteDto,
  ) {
    return this.routesService.update(id, user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Delete(':id')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Удалить маршрут и его точки (только автор)' })
  remove(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.remove(id, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post(':id/publish')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Опубликовать маршрут (нужна хотя бы одна точка)' })
  publish(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.publish(id, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post(':id/unpublish')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Снять маршрут с публикации' })
  unpublish(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.unpublish(id, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post(':id/points')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Добавить точку маршрута (автор)' })
  addPoint(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreatePointDto,
  ) {
    return this.routesService.addPoint(id, user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Patch(':id/points/:pointId')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Изменить точку маршрута (автор)' })
  updatePoint(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('pointId', ParseIntPipe) pointId: number,
    @Body() dto: UpdatePointDto,
  ) {
    return this.routesService.updatePoint(id, pointId, user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Delete(':id/points/:pointId')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Удалить точку маршрута (автор)' })
  removePoint(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('pointId', ParseIntPipe) pointId: number,
  ) {
    return this.routesService.removePoint(id, pointId, user.id);
  }
}