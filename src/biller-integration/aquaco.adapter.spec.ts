import { describe, it, expect } from 'vitest';
import { AquaCoAdapter } from './aquaco.adapter.js';

describe('AquaCoAdapter', () => {
  const adapter = new AquaCoAdapter('http://localhost:4002');

  it('gets the water bill from AquaCo (XML)', async () => {
    expect(await adapter.inquire({ accountNumber: 'ACC123' })).toBe('120.50');
  });

  it('pays the exact bill and AquaCo confirms', async () => {
    const outcome = await adapter.pay({ reference: 'PL-101', input: { accountNumber: 'ACC123' }, amount: '120.50' });
    expect(outcome).toEqual({ result: 'CONFIRMED' });
  });

  it('hard case 3: paying more than the bill gives a clear reason', async () => {
    const outcome = await adapter.pay({ reference: 'PL-102', input: { accountNumber: 'ACC123' }, amount: '200.00' });
    expect(outcome).toEqual({ result: 'REFUSED', reason: 'The amount is higher than your water bill' });
  });

  it('a suspended account is refused with a clear reason', async () => {
    const outcome = await adapter.pay({ reference: 'PL-103', input: { accountNumber: 'SUSP0001' }, amount: '50.00' });
    expect(outcome).toEqual({ result: 'REFUSED', reason: 'Your water account is suspended' });
  });

  it('gives up with TIMEOUT when AquaCo is too slow', async () => {
    const impatient = new AquaCoAdapter('http://localhost:4002', 500);
    const outcome = await impatient.pay({ reference: 'PL-104', input: { accountNumber: 'ACC123' }, amount: '50.00' });
    expect(outcome).toEqual({ result: 'TIMEOUT' });
  });
});