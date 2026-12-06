export interface FeeCalculationStrategy {
  calculate(amountMinor: bigint): bigint;
}
