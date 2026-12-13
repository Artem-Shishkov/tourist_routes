import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { DatabaseModule } from './database/database.module.js';
import { FavoritesModule } from './favorites/favorites.module.js';
import { FilesModule } from './files/files.module.js';
import { RegionsModule } from './regions/regions.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { RoutesModule } from './routes/routes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    DatabaseModule,
    AuthModule,
    RoutesModule,
    RegionsModule,
    FilesModule,
    ReviewsModule,
    FavoritesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}