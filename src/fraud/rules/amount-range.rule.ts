import { Injectable } from '@nestjs/common';
import { parseDecimalToMinorUnits } from '../../wallets/utils/money.util.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { FraudRule } from './fraud-rule.js';

const MINIMUM_MINOR = 500n;
const MAXIMUM_MINOR = 1_000_000n;

@Injectable()
export class AmountRangeRule extends FraudRule {
  protected async evaluate({ billAmount }: FraudCheckRequest): Promise<string | null> {
    const amountMinor = parseDecimalToMinorUnits(billAmount);
    if (amountMinor < MINIMUM_MINOR) {
      return 'Payment amount must be at least 5.00 EGP';
    }
    if (amountMinor > MAXIMUM_MINOR) {
      return 'Payment amount must not exceed 10,000.00 EGP';
    }
    return null;
  }
}