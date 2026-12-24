import { ServiceUnavailableException } from '@nestjs/common';
import { Pool } from 'pg';
import { HealthLiveResponseSchema, HealthReadyResponseSchema } from '@lifune/shared';
import { HealthController } from './health.controller';
import { JobsService } from '../jobs/jobs.service';

describe('HealthController', () => {
  const createController = (
    queryImpl: () => Promise<unknown>,
    queueEnabled: boolean,
    queueHealth: { ok: boolean; error?: string },
  ) => {
    const mockPool = { query: jest.fn(queryImpl) } as unknown as Pool;
    const mockJobs = {
      isEnabled: jest.fn(() => queueEnabled),
      isHealthy: jest.fn(async () => queueHealth),
    } as unknown as JobsService;
    return { controller: new HealthController(mockPool, mockJobs), mockPool, mockJobs };
  };

  it('returns valid liveness payload on GET /health/live', () => {
    const { controller } = createController(async () => ({}), true, { ok: true });
    const res = controller.getLive();
    expect(HealthLiveResponseSchema.parse(res).status).toBe('ok');
    expect(res.service).toBe('lifune-api');
  });

  it('returns 200 ok on GET /health/ready when Postgres and pg-boss are healthy', async () => {
    const { controller } = createController(async () => ({ rows: [{ '?column?': 1 }] }), true, {
      ok: true,
    });
    const res = await controller.getReady();
    expect(HealthReadyResponseSchema.parse(res).status).toBe('ok');
    expect(res.checks.database.status).toBe('up');
    expect(res.checks.jobQueue.status).toBe('up');
  });

  it('throws 503 when PostgreSQL check fails', async () => {
    const { controller } = createController(
      async () => {
        throw new Error('connection refused');
      },
      true,
      { ok: true },
    );

    await expect(controller.getReady()).rejects.toThrow(ServiceUnavailableException);
  });

  it('throws 503 when pg-boss check fails', async () => {
    const { controller } = createController(async () => ({ rows: [] }), true, {
      ok: false,
      error: 'pg-boss schema missing',
    });

    await expect(controller.getReady()).rejects.toThrow(ServiceUnavailableException);
  });
});
