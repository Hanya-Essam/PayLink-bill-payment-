import { NotificationType } from '../entities/notification.entity.js';

export interface PaymentLifecycleInput {
  customerId: number;
  paymentId: number;
  phoneNumber: string;
  emailAddress: string;
  message: string;
}

export interface PaymentLifecycleEvent extends PaymentLifecycleInput {
  type:
    | NotificationType.PAYMENT_COMPLETED
    | NotificationType.PAYMENT_FAILED
    | NotificationType.PAYMENT_UNKNOWN;
}
