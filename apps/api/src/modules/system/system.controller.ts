import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DEFAULT_TIMEZONE, SystemMetaResponse } from '@lifune/shared';
import type { AppEnv } from '../../config/env';

@Controller('api/v1/system')
export class SystemController {
  constructor(private readonly config: ConfigService<AppEnv, true>) {}

  @Get('meta')
  getMeta(): SystemMetaResponse {
    return {
      name: 'Lifune API',
      version: '0.1.0',
      phase: 'Phase 0',
      architecture: 'NestJS 11 Modular Monolith (Fastify)',
      orm: 'Drizzle ORM',
      queue: 'pg-boss',
      timezone: this.config.get('APP_TIMEZONE', { infer: true }) ?? DEFAULT_TIMEZONE,
      timestamp: new Date().toISOString(),
    };
  }
}
