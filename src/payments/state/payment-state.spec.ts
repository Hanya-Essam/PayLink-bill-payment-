import { describe, it, expect } from 'vitest';
import { PaymentStatus } from '../entities/payment.entity.js';
import { InvalidTransitionError, PaymentStateFactory } from './payment-state.js';

const state = (status: PaymentStatus) => PaymentStateFactory.from(status);

describe('Payment life cycle (brief 2.5)', () => {
  it.each([
    [PaymentStatus.INITIATED, PaymentStatus.FUNDS_HELD],
    [PaymentStatus.INITIATED, PaymentStatus.REJECTED],
    [PaymentStatus.FUNDS_HELD, PaymentStatus.SENT_TO_BILLER],
    [PaymentStatus.SENT_TO_BILLER, PaymentStatus.COMPLETED],
    [PaymentStatus.SENT_TO_BILLER, PaymentStatus.FAILED],
    [PaymentStatus.SENT_TO_BILLER, PaymentStatus.UNKNOWN],
    [PaymentStatus.UNKNOWN, PaymentStatus.COMPLETED],
    [PaymentStatus.UNKNOWN, PaymentStatus.FAILED],
    [PaymentStatus.FAILED, PaymentStatus.REFUNDED],
  ])('%s -> %s is allowed', (from, to) => {
    expect(state(from).canMoveTo(to)).toBe(true);
    expect(state(from).moveTo(to).status).toBe(to);
  });

  it.each([
    [PaymentStatus.COMPLETED, PaymentStatus.FAILED],
    [PaymentStatus.COMPLETED, PaymentStatus.COMPLETED],
    [PaymentStatus.UNKNOWN, PaymentStatus.REFUNDED],
    [PaymentStatus.INITIATED, PaymentStatus.SENT_TO_BILLER],
    [PaymentStatus.FUNDS_HELD, PaymentStatus.COMPLETED],
    [PaymentStatus.FUNDS_HELD, PaymentStatus.UNKNOWN],
    [PaymentStatus.REJECTED, PaymentStatus.FUNDS_HELD],
    [PaymentStatus.REFUNDED, PaymentStatus.COMPLETED],
  ])('%s -> %s is refused', (from, to) => {
    expect(state(from).canMoveTo(to)).toBe(false);
    expect(() => state(from).moveTo(to)).toThrow(InvalidTransitionError);
  });

  it('Completed, Rejected and Refunded are final', () => {
    expect(state(PaymentStatus.COMPLETED).isFinal).toBe(true);
    expect(state(PaymentStatus.REJECTED).isFinal).toBe(true);
    expect(state(PaymentStatus.REFUNDED).isFinal).toBe(true);
    expect(state(PaymentStatus.UNKNOWN).isFinal).toBe(false);
  });

  it('the error message names both states', () => {
    expect(() => state(PaymentStatus.COMPLETED).moveTo(PaymentStatus.FAILED)).toThrow('Completed -> Failed');
  });
});