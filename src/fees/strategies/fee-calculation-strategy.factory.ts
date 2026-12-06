import { BadRequestException, Injectable } from '@nestjs/common';
import {
  FeeCalculationType,
  FeeConfiguration,
} from '../entities/fee-configuration.entity.js';
import { parseAmountToMinorUnits } from '../utils/fee-calculation.util.js';
import { FeeCalculationStrategy } from './fee-calculation.strategy.js';
import { FixedFeeStrategy } from './fixed-fee.strategy.js';
import { PercentageMinimumFeeStrategy } from './percentage-minimum-fee.strategy.js';
import { ThresholdFeeStrategy } from './threshold-fee.strategy.js';

@Injectable()
export class FeeCalculationStrategyFactory {
  create(
    serviceName: string,
    configuration?: FeeConfiguration | null,
  ): FeeCalculationStrategy {
    return configuration
      ? this.createConfiguredStrategy(configuration)
      : this.createDefaultStrategy(serviceName);
  }

  private createConfiguredStrategy(
    configuration: FeeConfiguration,
  ): FeeCalculationStrategy {
    switch (configuration.calculationType) {
      case FeeCalculationType.FIXED:
        return new FixedFeeStrategy(
          this.parseConfiguredAmount(configuration.fixedAmount, 'Fixed fee'),
        );
      case FeeCalculationType.PERCENTAGE_MINIMUM:
        if (
          configuration.percentageBasisPoints === null ||
          configuration.percentageBasisPoints === undefined ||
          configuration.minimumFee === null ||
          configuration.minimumFee === undefined
        ) {
          throw new BadRequestException('Percentage fee rule is incomplete');
        }
        return new PercentageMinimumFeeStrategy(
          configuration.percentageBasisPoints,
          parseAmountToMinorUnits(configuration.minimumFee),
        );
      case FeeCalculationType.THRESHOLD:
        return new ThresholdFeeStrategy(
          this.parseConfiguredAmount(
            configuration.thresholdAmount,
            'Threshold amount',
          ),
          this.parseConfiguredAmount(
            configuration.feeAtOrBelowThreshold,
            'Fee at or below threshold',
          ),
          this.parseConfiguredAmount(
            configuration.feeAboveThreshold,
            'Fee above threshold',
          ),
        );
      default:
        throw new BadRequestException('Unsupported fee calculation type');
    }
  }

  private createDefaultStrategy(
    serviceName: string,
  ): FeeCalculationStrategy {
    const name = serviceName.toLowerCase();
    if (name.includes('electricity') || name.includes('water')) {
      return new FixedFeeStrategy(250n);
    }
    if (name.includes('mobile') || name.includes('top-up')) {
      return new PercentageMinimumFeeStrategy(150, 100n);
    }
    if (name.includes('internet')) {
      return new ThresholdFeeStrategy(20000n, 200n, 400n);
    }
    throw new BadRequestException(
      'No fee rule is configured for this service',
    );
  }

  private parseConfiguredAmount(
    amount: string | null | undefined,
    label: string,
  ): bigint {
    if (amount === null || amount === undefined) {
      throw new BadRequestException(`${label} is not configured`);
    }
    return parseAmountToMinorUnits(amount);
  }
}
