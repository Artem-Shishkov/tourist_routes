import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class AppController {
  @Get()
  health() {
    return {
      status: 'ok',
      service: 'tourist-routes-api',
      time: new Date().toISOString(),
    };
  }
}