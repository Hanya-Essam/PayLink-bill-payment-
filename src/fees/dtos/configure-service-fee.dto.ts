import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { FeeCalculationType } from '../entities/fee-configuration.entity.js';

const AMOUNT_PATTERN = /^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/;

export class ConfigureServiceFeeDto {
  @IsEnum(FeeCalculationType)
  calculationType: FeeCalculationType;

  @IsOptional()
  @IsString()
  @Matches(AMOUNT_PATTERN)
  fixedAmount?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10000)
  percentageBasisPoints?: number;

  @IsOptional()
  @IsString()
  @Matches(AMOUNT_PATTERN)
  minimumFee?: string;

  @IsOptional()
  @IsString()
  @Matches(AMOUNT_PATTERN)
  thresholdAmount?: string;

  @IsOptional()
  @IsString()
  @Matches(AMOUNT_PATTERN)
  feeAtOrBelowThreshold?: string;

  @IsOptional()
  @IsString()
  @Matches(AMOUNT_PATTERN)
  feeAboveThreshold?: string;
}
