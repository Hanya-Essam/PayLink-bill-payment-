import { FeeCalculationStrategy } from './fee-calculation.strategy.js';

export class ThresholdFeeStrategy implements FeeCalculationStrategy {
  constructor(
    private readonly thresholdMinor: bigint,
    private readonly feeAtOrBelowThresholdMinor: bigint,
    private readonly feeAboveThresholdMinor: bigint,
  ) {}

  calculate(amountMinor: bigint): bigint {
    return amountMinor <= this.thresholdMinor
      ? this.feeAtOrBelowThresholdMinor
      : this.feeAboveThresholdMinor;
  }
}
