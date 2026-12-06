import { IsBoolean, IsIn, IsNotEmpty, IsString, Matches } from 'class-validator';
import { RequiredInputFieldType } from '../interfaces/required-input-field.interface.js';

export class RequiredInputFieldDto {
  @IsString()
  @Matches(/^[A-Za-z][A-Za-z0-9_]*$/)
  name: string;

  @IsString()
  @IsNotEmpty()
  label: string;

  @IsIn(['string', 'number'])
  type: RequiredInputFieldType;

  @IsBoolean()
  required: boolean;
}
