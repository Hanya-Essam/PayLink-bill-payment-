import { describe, it, expect, vi } from 'vitest';
import { PaymentStatus } from '../entities/payment.entity.js';
import { ResolvePaymentUsecase } from './resolve-payment.usecase.js';

function setup(status: PaymentStatus) {
  const payment = {
    id: 7,
    reference: 'PAY-7',
    idempotencyKey: 'key-7',
    status,
    customer: { id: 1, phoneNumber: '+201001234567', email: 'sara@example.com' },
    agent: null,
    service: { id: 1 },
    totalAmount: '352.50',
    feeAmount: '2.50',
    failureReason: null as string | null,
    nextRetryAt: null as Date | null,
  };
  const payments = { findOne: vi.fn().mockResolvedValue(payment), save: vi.fn().mockResolvedValue(undefined) };
  const history = { create: vi.fn((data) => data), save: vi.fn().mockResolvedValue(undefined) };
  const ledger = { capture: vi.fn(), release: vi.fn(), topUp: vi.fn() };
  const publisher = { paymentCompleted: vi.fn(), paymentFailed: vi.fn(), paymentUnknown: vi.fn() };
  const audit = { record: vi.fn() };
  const usecase = new ResolvePaymentUsecase(
    payments as never,
    history as never,
    ledger as never,
    publisher as never,
    audit as never,
  );
  return { usecase, payment, ledger, audit };
}

describe('ResolvePaymentUsecase follows the payment life cycle', () => {
  it('SentToBiller -> Completed: the held money is captured', async () => {
    const { usecase, payment, ledger } = setup(PaymentStatus.SENT_TO_BILLER);

    await usecase.complete(7);

    expect(payment.status).toBe(PaymentStatus.COMPLETED);
    expect(ledger.capture).toHaveBeenCalledOnce();
  });

  it('Unknown -> Completed when the biller confirms later', async () => {
    const { usecase, payment } = setup(PaymentStatus.UNKNOWN);

    await usecase.complete(7);

    expect(payment.status).toBe(PaymentStatus.COMPLETED);
  });

  it('a completed payment is never completed twice (no second capture)', async () => {
    const { usecase, payment, ledger } = setup(PaymentStatus.COMPLETED);

    await usecase.complete(7);

    expect(payment.status).toBe(PaymentStatus.COMPLETED);
    expect(ledger.capture).not.toHaveBeenCalled();
  });

  it('SentToBiller -> Failed -> Refunded: the hold is released with the reason', async () => {
    const { usecase, payment, ledger } = setup(PaymentStatus.SENT_TO_BILLER);

    await usecase.fail(7, 'Your water account is suspended');

    expect(payment.status).toBe(PaymentStatus.REFUNDED);
    expect(payment.failureReason).toBe('Your water account is suspended');
    expect(ledger.release).toHaveBeenCalledOnce();
  });

  it('a completed payment cannot fail', async () => {
    const { usecase, payment, ledger } = setup(PaymentStatus.COMPLETED);

    await usecase.fail(7, 'late refusal');

    expect(payment.status).toBe(PaymentStatus.COMPLETED);
    expect(ledger.release).not.toHaveBeenCalled();
  });

  it('SentToBiller -> Unknown: money stays held and the first retry is planned', async () => {
    const { usecase, payment, ledger } = setup(PaymentStatus.SENT_TO_BILLER);

    await usecase.unknown(7);

    expect(payment.status).toBe(PaymentStatus.UNKNOWN);
    expect(payment.nextRetryAt).not.toBeNull();
    expect(ledger.release).not.toHaveBeenCalled();
  });

  it('FundsHeld cannot jump to Unknown (it must be sent to the biller first)', async () => {
    const { usecase, payment } = setup(PaymentStatus.FUNDS_HELD);

    await usecase.unknown(7);

    expect(payment.status).toBe(PaymentStatus.FUNDS_HELD);
  });

  it('hard case 6: a second SUCCESS callback is ignored and logged', async () => {
    const { usecase, ledger, audit } = setup(PaymentStatus.COMPLETED);

    await usecase.callback({ reference: 'PAY-7', result: 'SUCCESS' });

    expect(ledger.capture).not.toHaveBeenCalled();
    expect(audit.record).toHaveBeenCalledWith('PAYMENT_DUPLICATE_CALLBACK_IGNORED', expect.any(String), 7, null);
  });
});