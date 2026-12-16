import { PaymentStatus } from '../entities/payment.entity.js';

export class PaymentResponseDto {
  id: number;
  reference: string;
  idempotencyKey: string;
  customerId: number;
  agentId: number | null;
  serviceId: number;
  accountNumber: string;
  billReference: string | null;
  billAmount: string;
  feeAmount: string;
  totalAmount: string;
  commissionAmount: string;
  status: PaymentStatus;
  failureReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  retryCount: number;
  unknownAt: Date | null;
  nextRetryAt: Date | null;
}
