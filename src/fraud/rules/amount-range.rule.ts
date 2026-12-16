import { Inject, Injectable } from '@nestjs/common';
import { parseDecimalToMinorUnits } from '../../wallets/utils/money.util.js';
import { FRAUD_LIMITS, formatEgp, type FraudLimits } from '../fraud-limits.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { FraudRule } from './fraud-rule.js';

@Injectable()
export class AmountRangeRule extends FraudRule {
  constructor(@Inject(FRAUD_LIMITS) private readonly limits: FraudLimits) {
    super();
  }

  protected async evaluate({
    billAmount,
  }: FraudCheckRequest): Promise<string | null> {
    const amountMinor = parseDecimalToMinorUnits(billAmount);
    if (amountMinor < this.limits.minPaymentMinor) {
      return `Payment amount must be at least ${formatEgp(this.limits.minPaymentMinor)} EGP`;
    }
    if (amountMinor > this.limits.maxPaymentMinor) {
      return `Payment amount must not exceed ${formatEgp(this.limits.maxPaymentMinor)} EGP`;
    }
    return null;
  }
}
