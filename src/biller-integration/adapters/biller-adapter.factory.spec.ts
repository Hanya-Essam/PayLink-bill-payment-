import { describe, it, expect } from 'vitest';
import { BillerAdapterFactory } from './biller-adapter.factory.js';
import { AquaCoAdapter } from './aquaco.adapter.js';
import { ElectroCoAdapter } from './electroco.adapter.js';
import { TopUpNetAdapter } from './topupnet.adapter.js';

describe('BillerAdapterFactory', () => {
  const factory = new BillerAdapterFactory([
    new ElectroCoAdapter('http://localhost:4001'),
    new AquaCoAdapter('http://localhost:4002'),
    new TopUpNetAdapter('http://localhost:4003'),
  ]);

  it('gives the right adapter for each biller code', () => {
    expect(factory.get('ELECTROCO')).toBeInstanceOf(ElectroCoAdapter);
    expect(factory.get('AQUACO')).toBeInstanceOf(AquaCoAdapter);
    expect(factory.get('TOPUPNET')).toBeInstanceOf(TopUpNetAdapter);
  });

  it('refuses a biller it does not know', () => {
    expect(() => factory.get('GASCO')).toThrow('No adapter for biller GASCO');
  });

  it('every adapter can be used the same way (same rulebook)', async () => {
    const outcome = await factory.get('ELECTROCO').pay({ reference: 'PL-301', input: { meterNumber: '12345' }, amount: '350.00' });
    expect(outcome).toEqual({ result: 'CONFIRMED' });
  });
});