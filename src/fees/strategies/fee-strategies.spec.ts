import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { FeeCalculationType, FeeConfiguration } from '../entities/fee-configuration.entity.js';
import { FeeCalculationStrategyFactory } from './fee-calculation-strategy.factory.js';
import { FixedFeeStrategy } from './fixed-fee.strategy.js';
import { PercentageMinimumFeeStrategy } from './percentage-minimum-fee.strategy.js';
import { ThresholdFeeStrategy } from './threshold-fee.strategy.js';

const factory = new FeeCalculationStrategyFactory();
const fee = (serviceName: string, amountPiasters: bigint, configuration?: Partial<FeeConfiguration>) =>
  factory.create(serviceName, configuration as FeeConfiguration | undefined).calculate(amountPiasters);

describe('Fee strategies (brief 2.5 business rules)', () => {
  it('electricity and water: fixed 2.50 EGP whatever the amount', () => {
    expect(fee('Electricity bill', 35000n)).toBe(250n);
    expect(fee('Water bill', 1000000n)).toBe(250n);
  });

  it('mobile top-up: 1.5% of the amount', () => {
    expect(fee('Mobile top-up', 100000n)).toBe(1500n);
  });

  it('mobile top-up: never less than 1 EGP', () => {
    expect(fee('Mobile top-up', 5000n)).toBe(100n);
  });

  it('internet: 2 EGP up to 200 EGP, 4 EGP above', () => {
    expect(fee('Internet package', 20000n)).toBe(200n);
    expect(fee('Internet package', 20001n)).toBe(400n);
  });

  it('a service with no rule is refused', () => {
    expect(() => fee('Gas bill', 1000n)).toThrow('No fee rule is configured for this service');
  });

  it('an admin fixed rule replaces the default', () => {
    expect(fee('Electricity bill', 35000n, { calculationType: FeeCalculationType.FIXED, fixedAmount: '3.75' })).toBe(375n);
  });

  it('an admin percentage rule', () => {
    const rule = { calculationType: FeeCalculationType.PERCENTAGE_MINIMUM, percentageBasisPoints: 200, minimumFee: '1.00' };

    expect(fee('anything', 100000n, rule)).toBe(2000n);
  });

  it('an admin threshold rule', () => {
    const rule = {
      calculationType: FeeCalculationType.THRESHOLD,
      thresholdAmount: '100.00',
      feeAtOrBelowThreshold: '1.00',
      feeAboveThreshold: '3.00',
    };

    expect(fee('anything', 10000n, rule)).toBe(100n);
    expect(fee('anything', 10001n, rule)).toBe(300n);
  });

  it('an incomplete admin rule is refused', () => {
    expect(() => fee('x', 1n, { calculationType: FeeCalculationType.FIXED, fixedAmount: null })).toThrow(
      'Fixed fee is not configured',
    );
    expect(() =>
      fee('x', 1n, { calculationType: FeeCalculationType.PERCENTAGE_MINIMUM, percentageBasisPoints: 150, minimumFee: null }),
    ).toThrow('Percentage fee rule is incomplete');
    expect(() => fee('x', 1n, { calculationType: 'other' as FeeCalculationType })).toThrow(BadRequestException);
  });

  it('each strategy works on its own', () => {
    expect(new FixedFeeStrategy(250n).calculate(1n)).toBe(250n);
    expect(new PercentageMinimumFeeStrategy(150, 100n).calculate(1000000n)).toBe(15000n);
    expect(new ThresholdFeeStrategy(20000n, 200n, 400n).calculate(30000n)).toBe(400n);
  });
});
