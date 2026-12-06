import { Test } from '@nestjs/testing';
import { describe, it, expect } from 'vitest';
import { BillerAdapterFactory } from './biller-adapter.factory.js';
import { BillerIntegrationModule } from './biller-integration.module.js';

describe('BillerIntegrationModule', () => {
  it('Nest can build the module and give us the factory', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [BillerIntegrationModule],
    }).compile();

    const factory = moduleRef.get(BillerAdapterFactory);

    expect(factory.get('ELECTROCO').code).toBe('ELECTROCO');
  });
});