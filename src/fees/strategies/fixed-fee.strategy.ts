import { FeeCalculationStrategy } from './fee-calculation.strategy.js';

export class FixedFeeStrategy implements FeeCalculationStrategy {
  constructor(private readonly feeMinor: bigint) {}

  calculate(_amountMinor: bigint): bigint {
    return this.feeMinor;
  }
}
