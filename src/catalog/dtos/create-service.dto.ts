import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsString,
  Matches,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { RequiredInputFieldDto } from './required-input-field.dto.js';

const AMOUNT_PATTERN = /^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/;

export class CreateServiceDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  name: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequiredInputFieldDto)
  requiredFields: RequiredInputFieldDto[];

  @IsString()
  @Matches(AMOUNT_PATTERN)
  minAmount: string;

  @IsString()
  @Matches(AMOUNT_PATTERN)
  maxAmount: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}
