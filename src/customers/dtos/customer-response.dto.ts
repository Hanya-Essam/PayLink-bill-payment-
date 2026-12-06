import { Exclude, Expose } from 'class-transformer';

export class CustomerResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  phoneNumber: string;

  @Expose()
  isVerified: boolean;

  @Expose()
  isBlocked: boolean;

  @Expose()
  createdAt: Date;

  password: string;
}