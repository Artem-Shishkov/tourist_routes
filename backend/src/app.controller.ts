import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Служебное')
@Controller('health')
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Проверка работоспособности API' })
  health() {
    return {
      status: 'ok',
      service: 'tourist-routes-api',
      time: new Date().toISOString(),
    };
  }
}