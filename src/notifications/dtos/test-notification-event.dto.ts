import { Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsString,
  Min,
} from 'class-validator';
import { NotificationType } from '../entities/notification.entity.js';

export class TestNotificationEventDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  customerId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  paymentId: number;

  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsEmail()
  emailAddress: string;

  @IsString()
  @IsNotEmpty()
  message: string;
}
