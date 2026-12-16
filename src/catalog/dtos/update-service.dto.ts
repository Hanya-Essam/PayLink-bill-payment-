import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  Matches,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RequiredInputFieldDto } from './required-input-field.dto.js';

const AMOUNT_PATTERN = /^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/;

export class UpdateServiceDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  name?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequiredInputFieldDto)
  requiredFields?: RequiredInputFieldDto[];

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(AMOUNT_PATTERN)
  minAmount?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(AMOUNT_PATTERN)
  maxAmount?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}
