import { describe, expect, it, vi } from 'vitest';
import { loadFraudLimits } from './fraud-limits.js';
import { FraudService } from './fraud.service.js';
import { AmountRangeRule } from './rules/amount-range.rule.js';
import { BlockedAccountRule } from './rules/blocked-account.rule.js';
import { DailyLimitRule } from './rules/daily-limit.rule.js';
import { VelocityRule } from './rules/velocity.rule.js';

function setup(
  options: {
    blocked?: boolean;
    spentToday?: string;
    recentPayments?: number;
  } = {},
) {
  const query = {
    select: () => query,
    where: () => query,
    andWhere: () => query,
    getRawOne: vi.fn().mockResolvedValue({ total: options.spentToday ?? '0' }),
  };
  const payments = {
    createQueryBuilder: () => query,
    count: vi.fn().mockResolvedValue(options.recentPayments ?? 1),
  };
  const customers = { save: vi.fn() };
  const limits = loadFraudLimits({});
  const service = new FraudService(
    new AmountRangeRule(limits),
    new BlockedAccountRule(customers as never),
    new DailyLimitRule(payments as never, limits),
    new VelocityRule(payments as never, customers as never, limits),
  );
  const customer = {
    id: 1,
    isVerified: false,
    isBlocked: options.blocked ?? false,
    blockedUntil: options.blocked ? new Date(Date.now() + 60_000) : null,
  };
  return { service, customer, payments };
}

describe('FraudService: the 4 checks before money is held', () => {
  it('a normal payment passes every check', async () => {
    const { service, customer } = setup();

    expect(await service.check(customer as never, '350.00', '352.50')).toEqual({
      allowed: true,
    });
  });

  it('the amount is checked first: a tiny payment is refused before any database query', async () => {
    const { service, customer, payments } = setup();

    expect(
      await service.check(customer as never, '1.00', '3.50'),
    ).toMatchObject({ allowed: false });
    expect(payments.count).not.toHaveBeenCalled();
  });

  it('a blocked customer is refused', async () => {
    const { service, customer } = setup({ blocked: true });

    expect(await service.check(customer as never, '350.00', '352.50')).toEqual({
      allowed: false,
      reason: 'Customer account is temporarily blocked',
    });
  });

  it('the daily limit is checked', async () => {
    const { service, customer } = setup({ spentToday: '4800.00' });

    expect(
      (await service.check(customer as never, '350.00', '352.50')).allowed,
    ).toBe(false);
  });

  it('velocity is checked last', async () => {
    const { service, customer } = setup({ recentPayments: 6 });

    expect(await service.check(customer as never, '350.00', '352.50')).toEqual({
      allowed: false,
      reason: 'Too many payment attempts; account is blocked for 10 minutes',
    });
  });
});
