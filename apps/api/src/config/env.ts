import { z } from 'zod';
import { DEFAULT_TIMEZONE } from '@lifune/shared';

export const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  HOST: z.string().default('::'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  APP_TIMEZONE: z.string().default(DEFAULT_TIMEZONE),
  DATABASE_URL: z.string().url().default('postgresql://lifune:lifune_dev@localhost:5432/lifune'),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://127.0.0.1:3000'),
  PG_BOSS_ENABLED: z
    .string()
    .transform((v) => v !== 'false' && v !== '0')
    .default('true'),
  PG_BOSS_SCHEMA: z.string().default('pgboss'),
});

export type AppEnv = z.infer<typeof EnvSchema>;

export function validateEnv(config: Record<string, unknown>): AppEnv {
  return EnvSchema.parse(config);
}
