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