import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';
import { HealthLiveResponse, HealthReadyResponse } from '@lifune/shared';
import { PG_POOL } from '../../database/db.module';
import { JobsService } from '../jobs/jobs.service';

@Controller('health')
export class HealthController {
  constructor(
    @Inject(PG_POOL) private readonly pool: Pool,
    private readonly jobsService: JobsService,
  ) {}

  @Get('live')
  getLive(): HealthLiveResponse {
    return {
      status: 'ok',
      service: 'lifune-api',
      uptimeSeconds: Math.round(process.uptime() * 10) / 10,
      timestamp: new Date().toISOString(),
    };
  }

  @Get('ready')
  async getReady(): Promise<HealthReadyResponse> {
    let dbStatus: 'up' | 'down' = 'down';
    let dbLatencyMs: number | undefined;
    let dbError: string | undefined;

    const start = Date.now();
    try {
      await this.pool.query('SELECT 1');
      dbLatencyMs = Date.now() - start;
      dbStatus = 'up';
    } catch (error) {
      dbError = error instanceof Error ? error.message : String(error);
    }

    const queueEnabled = this.jobsService.isEnabled();
    const queueHealth = await this.jobsService.isHealthy();
    const queueStatus: 'up' | 'down' | 'disabled' = !queueEnabled
      ? 'disabled'
      : queueHealth.ok
        ? 'up'
        : 'down';

    const overallHealthy = dbStatus === 'up' && (queueStatus === 'up' || queueStatus === 'disabled');

    const payload: HealthReadyResponse = {
      status: overallHealthy ? 'ok' : 'degraded',
      checks: {
        database: {
          status: dbStatus,
          ...(dbLatencyMs !== undefined ? { latencyMs: dbLatencyMs } : {}),
          ...(dbError ? { error: dbError } : {}),
        },
        jobQueue: {
          status: queueStatus,
          engine: 'pg-boss',
          ...(queueHealth.error ? { error: queueHealth.error } : {}),
        },
      },
      timestamp: new Date().toISOString(),
    };

    if (!overallHealthy) {
      throw new ServiceUnavailableException(payload);
    }

    return payload;
  }
}
