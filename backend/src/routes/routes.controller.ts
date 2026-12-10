import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
  Query
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { RequestUser } from '../auth/jwt-payload.interface.js';
import { UserRole } from '../database/enums/user-role.enum.js';
import { CreatePointDto } from './dto/create-point.dto.js';
import { CreateRouteDto } from './dto/create-route.dto.js';
import { UpdatePointDto } from './dto/update-point.dto.js';
import { UpdateRouteDto } from './dto/update-route.dto.js';
import { RoutesService } from './routes.service.js';
import { QueryRoutesDto } from './dto/query-routes.dto.js';

@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateRouteDto) {
    return this.routesService.create(user.id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Get('my')
  my(@CurrentUser() user: RequestUser) {
    return this.routesService.findMy(user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Get('my/:id')
  myOne(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.findMyOne(id, user.id);
  }

  @Get()
  findCatalog(@Query() query: QueryRoutesDto) {
    return this.routesService.findCatalog(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.routesService.findOnePublished(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Patch(':id')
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
  remove(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.remove(id, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post(':id/publish')
  publish(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.publish(id, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post(':id/unpublish')
  unpublish(@CurrentUser() user: RequestUser, @Param('id', ParseIntPipe) id: number) {
    return this.routesService.unpublish(id, user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.AUTHOR)
  @Post(':id/points')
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
  removePoint(
    @CurrentUser() user: RequestUser,
    @Param('id', ParseIntPipe) id: number,
    @Param('pointId', ParseIntPipe) pointId: number,
  ) {
    return this.routesService.removePoint(id, pointId, user.id);
  }
}