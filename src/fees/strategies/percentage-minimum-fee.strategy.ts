import { FeeCalculationStrategy } from './fee-calculation.strategy.js';

export class PercentageMinimumFeeStrategy implements FeeCalculationStrategy {
  constructor(
    private readonly percentageBasisPoints: number,
    private readonly minimumFeeMinor: bigint,
  ) {}

  calculate(amountMinor: bigint): bigint {
    const percentageFeeMinor =
      (amountMinor * BigInt(this.percentageBasisPoints) + 5000n) / 10000n;
    return percentageFeeMinor > this.minimumFeeMinor
      ? percentageFeeMinor
      : this.minimumFeeMinor;
  }
}
