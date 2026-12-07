import { describe, it, expect, vi } from 'vitest';
import { BillerIntegrationService } from './biller-integration.service.js';

describe('BillerIntegrationService.payAccount', () => {
  const pay = vi.fn().mockResolvedValue({ result: 'CONFIRMED' });
  const fields: Record<string, string> = { ELECTROCO: 'meterNumber', AQUACO: 'accountNumber', TOPUPNET: 'phoneNumber' };
  const factory = { get: vi.fn((code: string) => ({ code, accountField: fields[code], pay })) };
  const config = { get: vi.fn(() => undefined) };
  const service = new BillerIntegrationService(factory as never, config as never);

  it.each([
    ['ElectroCo', 'ELECTROCO', { meterNumber: '12345' }],
    ['AquaCo', 'AQUACO', { accountNumber: '12345' }],
    ['TopUpNet', 'TOPUPNET', { phoneNumber: '12345' }],
  ])('%s: uses code %s and the right input field', async (name, code, input) => {
    await service.payAccount(name, 'PAY-1', '12345', '50.00');

    expect(factory.get).toHaveBeenCalledWith(code);
    expect(pay).toHaveBeenLastCalledWith({
      reference: 'PAY-1',
      input,
      amount: '50.00',
      callbackUrl: 'http://localhost:3000/payments/callback',
    });
  });
});