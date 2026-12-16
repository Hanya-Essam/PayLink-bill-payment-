import { describe, it, expect, vi } from 'vitest';
import { CommandInvoker } from '../commands/command-invoker.js';
import { PaymentStatus } from '../entities/payment.entity.js';
import { PaymentRetryService } from './payment-retry.service.js';

const UNKNOWN_AT = new Date('2026-12-15T10:00:00Z');

function setup(answer: string, retryCount = 0) {
  const payment = {
    id: 7,
    reference: 'PAY-7',
    status: PaymentStatus.UNKNOWN,
    retryCount,
    unknownAt: UNKNOWN_AT,
    nextRetryAt: UNKNOWN_AT as Date | null,
    service: { biller: { name: 'ElectroCo' } },
  };
  const payments = { find: vi.fn().mockResolvedValue([payment]), save: vi.fn() };
  const history = { create: vi.fn((data) => data), save: vi.fn() };
  const audit = { record: vi.fn() };
  const billers = { queryPayment: vi.fn().mockResolvedValue(answer) };
  const resolve = { complete: vi.fn(), fail: vi.fn() };
  const service = new PaymentRetryService(
    payments as never,
    history as never,
    audit as never,
    billers as never,
    resolve as never,
    new CommandInvoker(),
  );
  return { service, payment, audit, resolve };
}

describe('PaymentRetryService really re-asks the biller (hard case 2)', () => {
  const now = new Date('2026-12-15T10:01:00Z');

  it('biller confirms on the first re-query -> the payment is completed', async () => {
    const { service, payment, resolve } = setup('CONFIRMED');

    await service.retryUnknownPayments(now);

    expect(resolve.complete).toHaveBeenCalledWith(7);
    expect(payment.retryCount).toBe(0);
  });

  it('biller still has no answer -> the next re-query is 5 minutes after Unknown', async () => {
    const { service, payment, audit } = setup('NOT_FOUND');

    await service.retryUnknownPayments(now);

    expect(payment.retryCount).toBe(1);
    expect(payment.nextRetryAt).toEqual(new Date('2026-12-15T10:05:00Z'));
    expect(audit.record).toHaveBeenCalledWith('PAYMENT_BILLER_REQUERY', expect.any(String), 7, null);
  });

  it('after the 3rd re-query it stops and waits for reconciliation (never refunds)', async () => {
    const { service, payment, audit, resolve } = setup('UNREACHABLE', 2);

    await service.retryUnknownPayments(now);

    expect(payment.retryCount).toBe(3);
    expect(payment.nextRetryAt).toBeNull();
    expect(resolve.fail).not.toHaveBeenCalled();
    expect(audit.record).toHaveBeenCalledWith('PAYMENT_RETRY_EXHAUSTED', expect.any(String), 7, null);
  });
});