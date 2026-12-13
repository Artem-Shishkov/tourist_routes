import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { diskStorage, type StorageEngine } from 'multer';

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

type DestinationCallback = (error: Error | null, destination: string) => void;
type FilenameCallback = (error: Error | null, filename: string) => void;
type FilterCallback = (error: Error | null, acceptFile: boolean) => void;

export interface ImageUploadOptions {
  storage: StorageEngine;
  limits: { fileSize: number };
  fileFilter: (req: Request, file: Express.Multer.File, callback: FilterCallback) => void;
}

export function createImageUploadOptions(config: ConfigService): ImageUploadOptions {
  const maxMb = Number(config.get<string>('MAX_FILE_SIZE_MB', '5'));
  return {
    storage: diskStorage({
      destination: (_req: Request, _file: Express.Multer.File, cb: DestinationCallback) => {
        const dir = join(process.cwd(), 'uploads');
        mkdirSync(dir, { recursive: true });
        cb(null, dir);
      },
      filename: (_req: Request, file: Express.Multer.File, cb: FilenameCallback) => {
        cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`);
      },
    }),
    limits: { fileSize: maxMb * 1024 * 1024 },
    fileFilter: (_req: Request, file: Express.Multer.File, cb: FilterCallback) => {
      const ext = extname(file.originalname).toLowerCase();
      if (!ALLOWED_MIME.includes(file.mimetype) || !ALLOWED_EXT.includes(ext)) {
        cb(new BadRequestException('Допустимы только изображения JPEG, PNG или WebP'), false);
        return;
      }
      cb(null, true);
    },
  };
}