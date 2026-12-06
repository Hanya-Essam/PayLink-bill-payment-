import { IsInt, IsPositive, IsOptional, IsString, Length, IsNumberString } from 'class-validator';

export class CreatePaymentDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  customerId?: number;

  @IsInt()
  @IsPositive()
  serviceId: number;

  @IsString()
  @Length(1, 128)
  accountNumber: string;

  @IsNumberString({ no_symbols: true })
  amount: string;

  @IsOptional()
  @IsString()
  @Length(1, 128)
  billReference?: string;
}
