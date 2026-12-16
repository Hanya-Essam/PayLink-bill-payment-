import { IsString, Matches } from 'class-validator';

export class TopUpDto {
  @IsString()
  @Matches(/^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/)
  amount: string;
}
