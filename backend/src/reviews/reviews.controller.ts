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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { RequestUser } from '../auth/jwt-payload.interface.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { ReviewsService } from './reviews.service.js';

@ApiTags('Отзывы')
@Controller('routes/:id/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'Отзывы о маршруте (публично)' })
  list(@Param('id', ParseIntPipe) id: number) {
    return this.reviewsService.list(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Оставить отзыв (1 отзыв на маршрут)' })
  create(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: RequestUser,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.create(id, user, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':reviewId')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Изменить свой отзыв' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @CurrentUser() user: RequestUser,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviewsService.update(id, reviewId, user, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':reviewId')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Удалить отзыв (автор отзыва или автор маршрута)' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Param('reviewId', ParseIntPipe) reviewId: number,
    @CurrentUser() user: RequestUser,
  ) {
    return this.reviewsService.remove(id, reviewId, user);
  }
}