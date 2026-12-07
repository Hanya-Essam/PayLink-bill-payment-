import { describe, it, expect } from 'vitest';
import { ElectroCoAdapter } from './electroco.adapter.js';

describe('ElectroCoAdapter', () => {
  const adapter = new ElectroCoAdapter('http://localhost:4001');

  it('gets the bill amount from ElectroCo', async () => {
    expect(await adapter.inquire({ meterNumber: '12345' })).toBe('350.00');
  });

  it('pays a bill and ElectroCo confirms', async () => {
    const outcome = await adapter.pay({ reference: 'PL-001', input: { meterNumber: '12345' }, amount: '350.00' });
    expect(outcome).toEqual({ result: 'CONFIRMED' });
  });

  it('ElectroCo refuses a meter that does not exist', async () => {
    const outcome = await adapter.pay({ reference: 'PL-002', input: { meterNumber: '11119999' }, amount: '350.00' });
    expect(outcome).toEqual({ result: 'REFUSED', reason: 'Meter number not found at ElectroCo' });
  });

  it('hard case 2: gives up and says TIMEOUT when ElectroCo is too slow', async () => {
    const impatient = new ElectroCoAdapter('http://localhost:4001', 1000);
    const outcome = await impatient.pay({ reference: 'PL-003', input: { meterNumber: '12340000' }, amount: '350.00' });
    expect(outcome).toEqual({ result: 'TIMEOUT' });
  });
});
describe('ElectroCo API v2 (change request)', () => {
  it('a request with the wrong signing secret is refused by ElectroCo', async () => {
    const wrongSecret = new ElectroCoAdapter('http://localhost:4001', 10000, 'not-the-shared-secret');

    const outcome = await wrongSecret.pay({ reference: 'PL-004', input: { meterNumber: '12345' }, amount: '350.00' });

    expect(outcome).toEqual({ result: 'REFUSED', reason: 'ElectroCo rejected the request signature' });
  });

  it('sends v2 field names, the amount in piasters and a signature', async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ state: 'SETTLED' }), { status: 200 });
    }) as typeof fetch;
    try {
      await new ElectroCoAdapter('http://electroco').pay({ reference: 'PL-005', input: { meterNumber: '12345' }, amount: '352.5' });
    } finally {
      globalThis.fetch = realFetch;
    }

    expect(calls[0].url).toBe('http://electroco/v2/transactions');
    expect(JSON.parse(calls[0].init.body as string)).toEqual({
      transaction_id: 'PL-005',
      meter_id: '12345',
      amount_piasters: 35250,
    });
    expect(calls[0].init.headers).toMatchObject({
      'x-electroco-timestamp': expect.stringMatching(/^\d+$/),
      'x-electroco-signature': expect.stringMatching(/^[0-9a-f]{64}$/),
    });
  });

  it('turns ElectroCo piasters back into pounds for PayLink', async () => {
    expect(await new ElectroCoAdapter('http://localhost:4001').inquire({ meterNumber: '12345' })).toBe('350.00');
  });
});
