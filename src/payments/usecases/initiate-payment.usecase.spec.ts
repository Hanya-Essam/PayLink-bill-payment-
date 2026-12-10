import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PaymentStatus } from '../entities/payment.entity.js';
import { InitiatePaymentUsecase } from './initiate-payment.usecase.js';

function setup(amount = '350.00') {
  const payments = {
    findOne: vi.fn().mockResolvedValue(null),
    create: vi.fn((data) => ({ ...data, id: 7 })),
    save: vi.fn().mockResolvedValue(undefined),
    count: vi.fn().mockResolvedValue(0),
    createQueryBuilder: vi.fn(() => {
      const query = {
        select: () => query,
        where: () => query,
        andWhere: () => query,
        getRawOne: async () => ({ total: '0' }),
      };
      return query;
    }),
  };
  const history = { create: vi.fn((data) => data), save: vi.fn().mockResolvedValue(undefined) };
  const customers = {
    findOneBy: vi.fn().mockResolvedValue({ id: 1, isVerified: false, isBlocked: false, blockedUntil: null }),
    save: vi.fn(),
  };
  const services = {
    findOne: vi.fn().mockResolvedValue({ id: 1, isActive: true, biller: { name: 'ElectroCo', isActive: true } }),
  };
  const fees = {
    calculateQuote: vi.fn().mockResolvedValue({ amount, serviceFee: '2.50', totalAmount: '352.50' }),
  };
  const ledger = { hold: vi.fn().mockResolvedValue(undefined) };
  const billers = { payAccount: vi.fn() };
  const fraud = {
    check: vi.fn(async (_customer: unknown, billAmount: string) =>
      Number(billAmount) < 5
        ? { allowed: false, reason: 'Payment amount must be at least 5.00 EGP' }
        : { allowed: true },
    ),
  };
  const resolvePayment = {
    complete: vi.fn().mockResolvedValue({ status: PaymentStatus.COMPLETED }),
    fail: vi.fn().mockResolvedValue({ status: PaymentStatus.REFUNDED }),
    unknown: vi.fn().mockResolvedValue({ status: PaymentStatus.UNKNOWN }),
  };

  const usecase = new InitiatePaymentUsecase(
    payments as never,
    history as never,
    customers as never,
    services as never,
    fees as never,
    ledger as never,
    billers as never,
    resolvePayment as never,
    fraud as never,
  );
  const body = { serviceId: 1, accountNumber: '12345', amount } as never;
  return { usecase, body, billers, resolvePayment, ledger, fraud };
}

describe('InitiatePaymentUsecase: payments really call the billers', () => {
  beforeEach(() => vi.clearAllMocks());

  it('sends the payment to the right biller with the account number and bill amount', async () => {
    const { usecase, body, billers } = setup();
    billers.payAccount.mockResolvedValue({ result: 'CONFIRMED' });

    await usecase.execute(1, body, 'key-1');

    expect(billers.payAccount).toHaveBeenCalledWith('ElectroCo', expect.stringMatching(/^PAY-/), '12345', '350.00');
  });

  it('biller confirms -> the payment is completed', async () => {
    const { usecase, body, billers, resolvePayment } = setup();
    billers.payAccount.mockResolvedValue({ result: 'CONFIRMED' });

    const result = await usecase.execute(1, body, 'key-2');

    expect(resolvePayment.complete).toHaveBeenCalledWith(7);
    expect(result.status).toBe(PaymentStatus.COMPLETED);
  });

  it('hard case 3: biller refuses -> failed and refunded with the biller reason', async () => {
    const { usecase, body, billers, resolvePayment } = setup();
    billers.payAccount.mockResolvedValue({ result: 'REFUSED', reason: 'The amount is higher than your water bill' });

    const result = await usecase.execute(1, body, 'key-3');

    expect(resolvePayment.fail).toHaveBeenCalledWith(7, 'The amount is higher than your water bill');
    expect(result.status).toBe(PaymentStatus.REFUNDED);
  });

  it('hard case 2: no answer in time -> Unknown, money stays held', async () => {
    const { usecase, body, billers, resolvePayment } = setup();
    billers.payAccount.mockResolvedValue({ result: 'TIMEOUT' });

    const result = await usecase.execute(1, body, 'key-4');

    expect(resolvePayment.unknown).toHaveBeenCalledWith(7);
    expect(result.status).toBe(PaymentStatus.UNKNOWN);
  });

  it('TopUpNet accepted -> waits in SentToBiller for the callback', async () => {
    const { usecase, body, billers, resolvePayment } = setup();
    billers.payAccount.mockResolvedValue({ result: 'ACCEPTED' });

    const result = await usecase.execute(1, body, 'key-5');

    expect(result.status).toBe(PaymentStatus.SENT_TO_BILLER);
    expect(resolvePayment.complete).not.toHaveBeenCalled();
    expect(resolvePayment.fail).not.toHaveBeenCalled();
  });

  it('a payment the fraud checks refuse is Rejected and never reaches the biller', async () => {
    const { usecase, body, billers, ledger, fraud } = setup('4.00');

    const result = await usecase.execute(1, body, 'key-6');

    expect(fraud.check).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }), '4.00', '352.50');
    expect(result.status).toBe(PaymentStatus.REJECTED);
    expect(result.failureReason).toBe('Payment amount must be at least 5.00 EGP');
    expect(ledger.hold).not.toHaveBeenCalled();
    expect(billers.payAccount).not.toHaveBeenCalled();
  });

  it('hard case 1: the same payment sent twice returns the first result, with one charge', async () => {
    const { usecase, body, billers, ledger } = setup();
    const first = {
      id: 7,
      reference: 'PAY-7',
      idempotencyKey: 'key-7',
      customer: { id: 1 },
      agent: null,
      service: { id: 1 },
      accountNumber: '12345',
      billAmount: '350.00',
      status: PaymentStatus.COMPLETED,
    };
    (usecase as unknown as { payments: { findOne: ReturnType<typeof vi.fn> } }).payments.findOne.mockResolvedValueOnce(first);

    const result = await usecase.execute(1, body, 'key-7');

    expect(result).toMatchObject({ id: 7, reference: 'PAY-7', status: PaymentStatus.COMPLETED });
    expect(ledger.hold).not.toHaveBeenCalled();
    expect(billers.payAccount).not.toHaveBeenCalled();
  });

  it('the same key reused for a different payment is refused', async () => {
    const { usecase, body } = setup();
    const other = {
      id: 8,
      customer: { id: 1 },
      service: { id: 1 },
      accountNumber: '99999',
      billAmount: '350.00',
    };
    (usecase as unknown as { payments: { findOne: ReturnType<typeof vi.fn> } }).payments.findOne.mockResolvedValueOnce(other);

    await expect(usecase.execute(1, body, 'key-8')).rejects.toThrow('Idempotency key was already used for a different payment');
  });
});
