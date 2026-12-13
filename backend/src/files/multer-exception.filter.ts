import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { Response } from 'express';
import { MulterError } from 'multer';

@Catch(MulterError, PayloadTooLargeException)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(exception: MulterError | PayloadTooLargeException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const maxMb = process.env.MAX_FILE_SIZE_MB ?? '5';
    const tooLarge =
      exception instanceof PayloadTooLargeException ||
      (exception instanceof MulterError && exception.code === 'LIMIT_FILE_SIZE');
    const status = tooLarge ? HttpStatus.PAYLOAD_TOO_LARGE : HttpStatus.BAD_REQUEST;
    const message = tooLarge
      ? `Файл слишком большой: максимум ${maxMb} МБ`
      : 'Некорректный файл';
    response.status(status).json({
      statusCode: status,
      message,
      error: tooLarge ? 'Payload Too Large' : 'Bad Request',
    });
  }
}