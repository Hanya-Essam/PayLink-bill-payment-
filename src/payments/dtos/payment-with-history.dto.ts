import { PaymentStatus } from '../entities/payment-status.enum.js';
import { PaymentResponseDto } from './payment-response.dto.js';

export class PaymentHistoryEntryDto {
  fromStatus: PaymentStatus | null;
  toStatus: PaymentStatus;
  reason: string | null;
  changedAt: Date;
}

export class PaymentWithHistoryDto extends PaymentResponseDto {
  history: PaymentHistoryEntryDto[];
}
