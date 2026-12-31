import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import PgBoss from 'pg-boss';
import type { AppEnv } from '../../config/env';

@Injectable()
export class JobsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(JobsService.name);
  private boss: PgBoss | null = null;
  private started = false;
  private installedVerified = false;
  private lastError: string | null = null;

  constructor(private readonly config: ConfigService<AppEnv, true>) {}

  async onModuleInit(): Promise<void> {
    const enabled = this.config.get('PG_BOSS_ENABLED', { infer: true });
    const nodeEnv = this.config.get('NODE_ENV', { infer: true });

    if (!enabled || nodeEnv === 'test') {
      this.logger.log('pg-boss queue disabled for current environment');
      return;
    }

    const databaseUrl = this.config.get('DATABASE_URL', { infer: true });
    const schema = this.config.get('PG_BOSS_SCHEMA', { infer: true });

    this.boss = new PgBoss({
      connectionString: databaseUrl,
      schema,
      monitorStateIntervalSeconds: 30,
    });

    this.boss.on('error', (error: Error) => {
      this.installedVerified = false;
      this.lastError = error.message;
      this.logger.error(`pg-boss error: ${error.message}`);
    });

    try {
      await this.boss.start();
      this.started = true;
      this.installedVerified = true;
      this.lastError = null;
      this.logger.log(`pg-boss started using schema "${schema}"`);
    } catch (error) {
      this.started = false;
      this.installedVerified = false;
      this.lastError = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to start pg-boss: ${this.lastError}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.boss && this.started) {
      await this.boss.stop({ graceful: true, timeout: 5000 });
      this.started = false;
      this.installedVerified = false;
      this.logger.log('pg-boss stopped gracefully');
    }
  }

  isEnabled(): boolean {
    return (
      this.config.get('PG_BOSS_ENABLED', { infer: true }) &&
      this.config.get('NODE_ENV', { infer: true }) !== 'test'
    );
  }

  async isHealthy(): Promise<{ ok: boolean; error?: string }> {
    if (!this.isEnabled()) {
      return { ok: true };
    }
    if (!this.boss || !this.started) {
      return { ok: false, error: this.lastError ?? 'pg-boss has not started' };
    }
    if (this.installedVerified && !this.lastError) {
      return { ok: true };
    }
    try {
      const installed = await this.boss.isInstalled();
      if (!installed) {
        this.installedVerified = false;
        return { ok: false, error: 'pg-boss schema is not installed' };
      }
      this.installedVerified = true;
      this.lastError = null;
      return { ok: true };
    } catch (error) {
      this.installedVerified = false;
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  @Cron('0 */15 * * * *')
  handleHousekeepingHeartbeat(): void {
    if (this.config.get('NODE_ENV', { infer: true }) === 'test') {
      return;
    }
    this.logger.debug('Scheduled housekeeping tick (Phase 0 stub)');
  }
}
