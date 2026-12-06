import { Type } from 'class-transformer';
import { IsInt, IsString, Matches, Min } from 'class-validator';

export class FeeQuoteQueryDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  serviceId: number;

  @IsString()
  @Matches(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/)
  amount: string;
}
