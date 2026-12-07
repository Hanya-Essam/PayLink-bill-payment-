import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { describe, it, expect } from 'vitest';
import { BillerIntegrationModule } from './biller-integration.module.js';
import { BillerIntegrationService } from './biller-integration.service.js';

describe('BillerIntegrationModule', () => {
  it('Nest builds the module and the service pays through the right adapter', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }), BillerIntegrationModule],
    }).compile();

    const billers = moduleRef.get(BillerIntegrationService);

    expect(await billers.inquire('ELECTROCO', { meterNumber: '12345' })).toBe('350.00');
    expect(await billers.pay('ELECTROCO', 'PL-401', { meterNumber: '12345' }, '350.00')).toEqual({ result: 'CONFIRMED' });
  });
});