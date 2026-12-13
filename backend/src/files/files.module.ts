import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { FilesController } from './files.controller.js';
import { createImageUploadOptions } from './upload.options.js';

@Module({
  imports: [
    MulterModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => createImageUploadOptions(config),
    }),
  ],
  controllers: [FilesController],
})
export class FilesModule {}