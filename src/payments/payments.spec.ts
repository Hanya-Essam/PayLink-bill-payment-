import { BadRequestException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ROLES } from '../common/constants/roles.constant.js';
import { PaymentStatus } from './entities/payment.entity.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { PaymentAuditService } from './services/payment-audit.service.js';
import { GetPaymentUsecase } from './usecases/get-payment.usecase.js';

const SECRET = 'biller-callback-dev-secret';
const body = { serviceId: 1, accountNumber: '12345', amount: '350' };

function setup(secret = SECRET) {
  const initiate = { execute: vi.fn().mockResolvedValue('initiated') };
  const resolve = {
    callback: vi.fn().mockResolvedValue('callback'),
    complete: vi.fn().mockResolvedValue('completed'),
    fail: vi.fn().mockResolvedValue('failed'),
    unknown: vi.fn().mockResolvedValue('unknown'),
  };
  const get = { execute: vi.fn().mockResolvedValue('payment') };
  const service = new PaymentsService(initiate as never, resolve as never, get as never);
  const config = { get: vi.fn().mockReturnValue(secret) };
  return { controller: new PaymentsController(service, config as never), initiate, resolve, get };
}
const as = (id: unknown, role = ROLES.USER) => ({ currentCustomer: { user: { _id: id }, role } }) as never;

describe('PaymentsController', () => {
  it('a customer pays for themself', async () => {
    const { controller, initiate } = setup();

    expect(await controller.initiate(as('1'), 'key-1', body)).toBe('initiated');
    expect(initiate.execute).toHaveBeenCalledWith(1, body, 'key-1', undefined);
  });

  it('an agent pays for a customer, and is recorded as the agent', async () => {
    const { controller, initiate } = setup();

    await controller.initiate(as('7', ROLES.AGENT), 'key-2', { ...body, customerId: 1 });

    expect(initiate.execute).toHaveBeenCalledWith(1, { ...body, customerId: 1 }, 'key-2', 7);
  });

  it('an agent must say which customer', () => {
    const { controller } = setup();

    expect(() => controller.initiate(as('7', ROLES.AGENT), 'key-3', body)).toThrow(BadRequestException);
  });

  it('without a logged-in customer -> 401', () => {
    expect(() => setup().controller.initiate(as(undefined), 'k', body)).toThrow(UnauthorizedException);
  });

  it('GET /payments/:id and the admin actions go to the right use case', async () => {
    const { controller, resolve, get } = setup();

    expect(await controller.getOne(as('1'), 9)).toBe('payment');
    expect(await controller.complete(9)).toBe('completed');
    expect(await controller.fail(9, { reason: 'Account closed' })).toBe('failed');
    expect(await controller.fail(9, {})).toBe('failed');
    expect(await controller.unknown(9)).toBe('unknown');
    expect(get.execute).toHaveBeenCalledWith(1, 9);
    expect(resolve.fail).toHaveBeenCalledWith(9, 'Account closed');
    expect(resolve.fail).toHaveBeenCalledWith(9, 'Biller refused payment');
  });

  it('a biller callback with the right secret is accepted', async () => {
    const { controller, resolve } = setup();
    const callback = { reference: 'PAY-1', result: 'SUCCESS' };

    expect(await controller.callback(SECRET, callback as never)).toBe('callback');
    expect(resolve.callback).toHaveBeenCalledWith(callback);
  });

  it.each([undefined, 'wrong', 'biller-callback-dev-secreX'])('security: a fake callback secret (%s) is refused', (secret) => {
    expect(() => setup().controller.callback(secret as never, {} as never)).toThrow(UnauthorizedException);
  });

  it('callbacks are refused when no secret is configured', () => {
    expect(() => setup('').controller.callback(SECRET, {} as never)).toThrow(
      'Biller callback authentication is not configured',
    );
  });
});

describe('GetPaymentUsecase', () => {
  const payment = {
    id: 9,
    reference: 'PAY-9',
    idempotencyKey: 'key-9',
    customer: { id: 1 },
    agent: null,
    service: { id: 2 },
    accountNumber: '12345',
    billReference: null,
    billAmount: '350.00',
    feeAmount: '2.50',
    totalAmount: '352.50',
    commissionAmount: '0.00',
    status: PaymentStatus.COMPLETED,
    failureReason: null,
    retryCount: 0,
    unknownAt: null,
    nextRetryAt: null,
  };
  const usecase = (found: unknown) => new GetPaymentUsecase({ findOne: vi.fn().mockResolvedValue(found) } as never);

  it('a customer sees their own payment', async () => {
    expect(await usecase(payment).execute(1, 9)).toMatchObject({
      id: 9,
      customerId: 1,
      agentId: null,
      serviceId: 2,
      totalAmount: '352.50',
      status: 'Completed',
    });
  });

  it('shows the agent when an agent made the payment', async () => {
    expect((await usecase({ ...payment, agent: { id: 7 } }).execute(1, 9)).agentId).toBe(7);
  });

  it("security: a customer cannot see someone else's payment", async () => {
    await expect(usecase(payment).execute(2, 9)).rejects.toThrow(ForbiddenException);
  });

  it('an unknown payment gives Payment not found', async () => {
    await expect(usecase(null).execute(1, 9)).rejects.toThrow(NotFoundException);
  });
});

describe('PaymentAuditService', () => {
  it('writes an audit row', async () => {
    const logs = { create: vi.fn((row) => row), save: vi.fn(async (row) => row) };

    const saved = await new PaymentAuditService(logs as never).record('PAYMENT_COMPLETED', 'done', 9, 1);

    expect(saved).toEqual({ action: 'PAYMENT_COMPLETED', details: 'done', paymentId: 9, actorCustomerId: 1 });
    expect(await new PaymentAuditService(logs as never).record('X', 'y')).toMatchObject({ paymentId: null, actorCustomerId: null });
  });
});
