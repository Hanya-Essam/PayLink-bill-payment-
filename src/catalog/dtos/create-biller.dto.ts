import { IsEnum, IsNotEmpty, IsString, Matches } from 'class-validator';
import { BillerProtocol } from '../entities/biller.entity.js';

export class CreateBillerDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  name: string;

  @IsEnum(BillerProtocol)
  protocol: BillerProtocol;
}
