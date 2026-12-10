import { IsInt, IsPositive, IsOptional, IsString, Length, Matches } from 'class-validator';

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

  // EGP with up to 2 decimals, e.g. "100" or "100.50" (same rule as top-ups)
  @IsString()
  @Matches(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/, {
    message: 'amount must be EGP with up to 2 decimals, e.g. 100 or 100.50',
  })
  amount: string;

  @IsOptional()
  @IsString()
  @Length(1, 128)
  billReference?: string;
}
