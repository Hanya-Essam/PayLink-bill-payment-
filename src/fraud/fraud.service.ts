import { Injectable } from '@nestjs/common';
import type { Customer } from '../customers/entities/customer.entity.js';
import type { FraudDecision } from './interfaces/fraud-check.interface.js';
import { AmountRangeRule } from './rules/amount-range.rule.js';
import { BlockedAccountRule } from './rules/blocked-account.rule.js';
import { DailyLimitRule } from './rules/daily-limit.rule.js';
import { FraudRule } from './rules/fraud-rule.js';
import { VelocityRule } from './rules/velocity.rule.js';

@Injectable()
export class FraudService {
  private readonly chain: FraudRule;

  constructor(
    amountRange: AmountRangeRule,
    blockedAccount: BlockedAccountRule,
    dailyLimit: DailyLimitRule,
    velocity: VelocityRule,
  ) {
    amountRange.setNext(blockedAccount).setNext(dailyLimit).setNext(velocity);
    this.chain = amountRange;
  }

  check(customer: Customer, billAmount: string, totalAmount: string): Promise<FraudDecision> {
    return this.chain.check({ customer, billAmount, totalAmount, now: new Date() });
  }
}