import { describe, expect, it } from 'vitest';
import { BillerAdapterFactory } from './adapters/biller-adapter.factory.js';
import { BillerIntegrationService } from './biller-integration.service.js';
import { BILLER_REGISTRY } from './biller-registry.js';
import type { BillerAdapter, PayRequest, QueryResult } from './interfaces/biller-adapter.interface.js';

class GasCoAdapter implements BillerAdapter {
  readonly code = 'GASCO';
  readonly accountField = 'customerCode';
  readonly received: PayRequest[] = [];

  async inquire(): Promise<string | null> {
    return '75.00';
  }

  async pay(request: PayRequest) {
    this.received.push(request);
    return { result: 'CONFIRMED' as const };
  }

  async query(): Promise<QueryResult> {
    return 'CONFIRMED';
  }
}

const config = { get: () => undefined };

describe('Hard case 8: a new biller is only a new adapter and one registry line', () => {
  it('GasCo works through the existing service and factory without changing them', async () => {
    const gasCo = new GasCoAdapter();
    const service = new BillerIntegrationService(new BillerAdapterFactory([gasCo]), config as never);

    expect(await service.inquire('GASCO', { customerCode: 'G-77' })).toBe('75.00');
    expect(await service.payAccount('GasCo', 'PAY-1', 'G-77', '75.00')).toEqual({ result: 'CONFIRMED' });
    expect(await service.queryPayment('GasCo', 'PAY-1')).toBe('CONFIRMED');
    expect(gasCo.received[0].input).toEqual({ customerCode: 'G-77' });
  });

  it('each adapter names its own account field, the service has no per-biller list', async () => {
    const adapters = BILLER_REGISTRY.map((register) => register(config as never, 1000));

    expect(adapters.map((adapter) => [adapter.code, adapter.accountField])).toEqual([
      ['ELECTROCO', 'meterNumber'],
      ['AQUACO', 'accountNumber'],
      ['TOPUPNET', 'phoneNumber'],
    ]);
  });

  it('two billers cannot use the same code', () => {
    expect(() => new BillerAdapterFactory([new GasCoAdapter(), new GasCoAdapter()])).toThrow(
      'Biller GASCO is registered twice',
    );
  });
});
