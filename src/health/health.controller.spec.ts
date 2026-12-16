import { ServiceUnavailableException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { HealthController } from './health.controller.js';

describe('GET /health (used by the deploy health check)', () => {
  it('answers ok when the database answers', async () => {
    const dataSource = { query: vi.fn().mockResolvedValue([{ '?column?': 1 }]) };

    expect(await new HealthController(dataSource as never).check()).toEqual({
      status: 'ok',
      database: 'up',
      uptimeSeconds: expect.any(Number),
    });
    expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('answers 503 when the database is down, so the deploy is rolled back', async () => {
    const dataSource = { query: vi.fn().mockRejectedValue(new Error('connection refused')) };

    await expect(new HealthController(dataSource as never).check()).rejects.toThrow(ServiceUnavailableException);
  });
});
