import { describe, expect, it, vi } from 'vitest';
import { loadFraudLimits } from '../fraud-limits.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { AmountRangeRule } from './amount-range.rule.js';
import { BlockedAccountRule } from './blocked-account.rule.js';
import { DailyLimitRule } from './daily-limit.rule.js';
import { FraudRule } from './fraud-rule.js';
import { VelocityRule } from './velocity.rule.js';

const NOW = new Date('2026-12-15T12:00:00Z');
const LIMITS = loadFraudLimits({}); // the defaults from the brief

function request(
  overrides: Partial<FraudCheckRequest> = {},
): FraudCheckRequest {
  return {
    customer: {
      id: 1,
      isVerified: false,
      isBlocked: false,
      blockedUntil: null,
    } as never,
    billAmount: '350.00',
    totalAmount: '352.50',
    now: NOW,
    ...overrides,
  };
}

function paymentsWith(spentToday: string, recentPayments = 0) {
  const query = {
    select: () => query,
    where: () => query,
    andWhere: () => query,
    getRawOne: vi.fn().mockResolvedValue({ total: spentToday }),
  };
  return {
    createQueryBuilder: () => query,
    count: vi.fn().mockResolvedValue(recentPayments),
  };
}

describe('AmountRangeRule (5 to 10,000 EGP)', () => {
  const rule = new AmountRangeRule(LIMITS);

  it('lets a normal amount through', async () => {
    expect(await rule.check(request())).toEqual({ allowed: true });
  });

  it('refuses less than 5 EGP', async () => {
    expect(await rule.check(request({ billAmount: '4.99' }))).toEqual({
      allowed: false,
      reason: 'Payment amount must be at least 5.00 EGP',
    });
  });

  it('refuses more than 10,000 EGP', async () => {
    expect(await rule.check(request({ billAmount: '10000.01' }))).toEqual({
      allowed: false,
      reason: 'Payment amount must not exceed 10,000.00 EGP',
    });
  });
});

describe('BlockedAccountRule', () => {
  it('refuses a customer who is still blocked', async () => {
    const customers = { save: vi.fn() };
    const blocked = {
      id: 1,
      isBlocked: true,
      blockedUntil: new Date('2026-12-15T12:05:00Z'),
    };

    expect(
      await new BlockedAccountRule(customers as never).check(
        request({ customer: blocked as never }),
      ),
    ).toEqual({
      allowed: false,
      reason: 'Customer account is temporarily blocked',
    });
  });

  it('unblocks a customer whose 10 minutes are over, and lets them pay', async () => {
    const customers = { save: vi.fn() };
    const expired = {
      id: 1,
      isBlocked: true,
      blockedUntil: new Date('2026-12-15T11:59:00Z'),
    };

    expect(
      await new BlockedAccountRule(customers as never).check(
        request({ customer: expired as never }),
      ),
    ).toEqual({
      allowed: true,
    });
    expect(expired).toMatchObject({ isBlocked: false, blockedUntil: null });
    expect(customers.save).toHaveBeenCalledWith(expired);
  });

  it('a block by support has no end time: it stays until support unblocks', async () => {
    const customers = { save: vi.fn() };
    const blockedBySupport = { id: 1, isBlocked: true, blockedUntil: null };

    expect(
      await new BlockedAccountRule(customers as never).check(
        request({ customer: blockedBySupport as never }),
      ),
    ).toEqual({
      allowed: false,
      reason: 'Customer account is blocked by support',
    });
    expect(blockedBySupport.isBlocked).toBe(true);
    expect(customers.save).not.toHaveBeenCalled();
  });

  it('lets a normal customer through without saving anything', async () => {
    const customers = { save: vi.fn() };

    expect(
      await new BlockedAccountRule(customers as never).check(request()),
    ).toEqual({ allowed: true });
    expect(customers.save).not.toHaveBeenCalled();
  });
});

describe('DailyLimitRule (5,000 basic / 30,000 verified)', () => {
  it('a basic customer can reach exactly 5,000 EGP', async () => {
    const rule = new DailyLimitRule(paymentsWith('4647.50') as never, LIMITS);

    expect(await rule.check(request())).toEqual({ allowed: true });
  });

  it('a basic customer cannot go over 5,000 EGP in one day', async () => {
    const rule = new DailyLimitRule(paymentsWith('4800.00') as never, LIMITS);

    expect(await rule.check(request())).toEqual({
      allowed: false,
      reason: 'Payment would exceed the applicable daily limit',
    });
  });

  it('a verified customer has 30,000 EGP', async () => {
    const rule = new DailyLimitRule(paymentsWith('4800.00') as never, LIMITS);
    const verified = {
      id: 1,
      isVerified: true,
      isBlocked: false,
      blockedUntil: null,
    };

    expect(await rule.check(request({ customer: verified as never }))).toEqual({
      allowed: true,
    });
  });

  it('counts nothing when the customer has no payments today', async () => {
    const payments = paymentsWith('0');
    payments.createQueryBuilder().getRawOne.mockResolvedValue(undefined);

    expect(
      await new DailyLimitRule(payments as never, LIMITS).check(request()),
    ).toEqual({ allowed: true });
  });
});

describe('VelocityRule (more than 5 payments in 60 seconds)', () => {
  it('5 payments in a minute is fine', async () => {
    const customers = { save: vi.fn() };

    expect(
      await new VelocityRule(
        paymentsWith('0', 5) as never,
        customers as never,
        LIMITS,
      ).check(request()),
    ).toEqual({
      allowed: true,
    });
  });

  it('the 6th payment in a minute blocks the account for 10 minutes', async () => {
    const customers = { save: vi.fn() };
    const customer = {
      id: 1,
      isVerified: false,
      isBlocked: false,
      blockedUntil: null,
    };

    const decision = await new VelocityRule(
      paymentsWith('0', 6) as never,
      customers as never,
      LIMITS,
    ).check(request({ customer: customer as never }));

    expect(decision).toEqual({
      allowed: false,
      reason: 'Too many payment attempts; account is blocked for 10 minutes',
    });
    expect(customer).toMatchObject({
      isBlocked: true,
      blockedUntil: new Date('2026-12-15T12:10:00Z'),
    });
    expect(customers.save).toHaveBeenCalledWith(customer);
  });
});

describe('FraudRule chain (Chain of Responsibility)', () => {
  class Recording extends FraudRule {
    constructor(
      private readonly name: string,
      private readonly reason: string | null,
      private readonly calls: string[],
    ) {
      super();
    }
    protected async evaluate(): Promise<string | null> {
      this.calls.push(this.name);
      return this.reason;
    }
  }

  it('every rule runs in order when all of them pass', async () => {
    const calls: string[] = [];
    const first = new Recording('first', null, calls);
    first
      .setNext(new Recording('second', null, calls))
      .setNext(new Recording('third', null, calls));

    expect(await first.check(request())).toEqual({ allowed: true });
    expect(calls).toEqual(['first', 'second', 'third']);
  });

  it('the first rule that refuses stops the chain', async () => {
    const calls: string[] = [];
    const first = new Recording('first', null, calls);
    first
      .setNext(new Recording('second', 'stop here', calls))
      .setNext(new Recording('third', null, calls));

    expect(await first.check(request())).toEqual({
      allowed: false,
      reason: 'stop here',
    });
    expect(calls).toEqual(['first', 'second']);
  });
});

describe('fraud limits come from configuration (brief 2.6)', () => {
  it('uses the brief values when nothing is set', () => {
    expect(loadFraudLimits({})).toEqual({
      minPaymentMinor: 500n,
      maxPaymentMinor: 1_000_000n,
      dailyLimitBasicMinor: 500_000n,
      dailyLimitVerifiedMinor: 3_000_000n,
      velocityMaxPayments: 5,
      velocityWindowMs: 60_000,
      velocityBlockMs: 600_000,
    });
  });

  it('an admin changes a limit in .env and the rule follows, no code change', async () => {
    const limits = loadFraudLimits({
      FRAUD_MAX_PAYMENT_EGP: '200',
      FRAUD_VELOCITY_BLOCK_MINUTES: '30',
    });

    expect(
      await new AmountRangeRule(limits).check(
        request({ billAmount: '350.00' }),
      ),
    ).toEqual({
      allowed: false,
      reason: 'Payment amount must not exceed 200.00 EGP',
    });
    const customers = { save: vi.fn() };
    expect(
      await new VelocityRule(
        paymentsWith('0', 6) as never,
        customers as never,
        limits,
      ).check(request()),
    ).toEqual({
      allowed: false,
      reason: 'Too many payment attempts; account is blocked for 30 minutes',
    });
  });
});
