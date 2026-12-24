import { ConfigService } from '@nestjs/config';
import { SystemMetaResponseSchema } from '@lifune/shared';
import { SystemController } from './system.controller';
import type { AppEnv } from '../../config/env';

describe('SystemController', () => {
  it('returns metadata conforming to SystemMetaResponseSchema', () => {
    const mockConfig = {
      get: jest.fn((key: string) => {
        if (key === 'APP_TIMEZONE') return 'Asia/Ho_Chi_Minh';
        return undefined;
      }),
    } as unknown as ConfigService<AppEnv, true>;

    const controller = new SystemController(mockConfig);
    const meta = controller.getMeta();
    const parsed = SystemMetaResponseSchema.parse(meta);

    expect(parsed.name).toBe('Lifune API');
    expect(parsed.phase).toBe('Phase 0');
    expect(parsed.orm).toBe('Drizzle ORM');
    expect(parsed.queue).toBe('pg-boss');
    expect(parsed.timezone).toBe('Asia/Ho_Chi_Minh');
  });
});
