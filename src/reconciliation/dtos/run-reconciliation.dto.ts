import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class RunReconciliationDto {
  @IsString()
  @IsNotEmpty()
  billerName: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  settlementDate: string;

  @IsString()
  @IsNotEmpty()
  csv: string;
}
