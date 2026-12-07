import { describe, it, expect } from 'vitest';
import { AquaCoAdapter } from './aquaco.adapter.js';
import { ElectroCoAdapter } from './electroco.adapter.js';
import { TopUpNetAdapter } from './topupnet.adapter.js';

describe('Billers answer "did you receive payment X?"', () => {
  it('ElectroCo: a paid reference is CONFIRMED, an unknown one is NOT_FOUND', async () => {
    const electro = new ElectroCoAdapter('http://localhost:4001');
    await electro.pay({ reference: 'Q-EC-1', input: { meterNumber: '12345' }, amount: '350.00' });

    expect(await electro.query('Q-EC-1')).toBe('CONFIRMED');
    expect(await electro.query('Q-EC-NEVER')).toBe('NOT_FOUND');
  });

  it('hard case 2: ElectroCo was too slow (TIMEOUT) but the re-query finds it paid', async () => {
    const impatient = new ElectroCoAdapter('http://localhost:4001', 300);

    const outcome = await impatient.pay({ reference: 'Q-EC-SLOW', input: { meterNumber: '12340000' }, amount: '100.00' });

    expect(outcome).toEqual({ result: 'TIMEOUT' });
    expect(await new ElectroCoAdapter('http://localhost:4001').query('Q-EC-SLOW')).toBe('CONFIRMED');
  });

  it('AquaCo: an accepted payment is CONFIRMED, a refused one was never received', async () => {
    const aqua = new AquaCoAdapter('http://localhost:4002');
    await aqua.pay({ reference: 'Q-AQ-1', input: { accountNumber: 'ACC123' }, amount: '120.50' });
    await aqua.pay({ reference: 'Q-AQ-2', input: { accountNumber: 'ACC123' }, amount: '999.00' });

    expect(await aqua.query('Q-AQ-1')).toBe('CONFIRMED');
    expect(await aqua.query('Q-AQ-2')).toBe('NOT_FOUND');
  }, 15000);

  it('TopUpNet: a top-up that is still running is PENDING', async () => {
    const topUp = new TopUpNetAdapter('http://localhost:4003');
    await topUp.pay({ reference: 'Q-TP-1', input: { phoneNumber: '01012345678' }, amount: '50.00', callbackUrl: 'http://localhost:4003/test-inbox' });

    expect(await topUp.query('Q-TP-1')).toBe('PENDING');
  });

  it('a biller that does not answer is UNREACHABLE (we still do not know)', async () => {
    expect(await new ElectroCoAdapter('http://localhost:1', 300).query('X')).toBe('UNREACHABLE');
  });
});