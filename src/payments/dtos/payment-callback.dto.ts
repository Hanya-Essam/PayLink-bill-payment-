import { IsIn, IsInt, IsOptional, IsPositive, IsString, Length } from 'class-validator';

export class PaymentCallbackDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  paymentId?: number;

  @IsOptional()
  @IsString()
  @Length(1, 128)
  reference?: string;

  @IsString()
  @IsIn(['COMPLETED', 'FAILED', 'SUCCESS', 'FAILURE'])
  result: 'COMPLETED' | 'FAILED' | 'SUCCESS' | 'FAILURE';
}
