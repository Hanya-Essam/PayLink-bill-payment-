import { IsDateString, IsInt, Min } from 'class-validator';

export class CreateBillerFeePromotionDto {
  @IsInt()
  @Min(1)
  billerId: number;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;
}
