export const PAYMENT_EVENTS = {
  COMPLETED: 'payment.completed',
  FAILED: 'payment.failed',
  UNKNOWN: 'payment.unknown',
} as const;

export type PaymentEventTopic = (typeof PAYMENT_EVENTS)[keyof typeof PAYMENT_EVENTS];

export const ALL_PAYMENT_EVENTS: PaymentEventTopic[] = Object.values(PAYMENT_EVENTS);

export interface PaymentEvent {
  topic: PaymentEventTopic;
  paymentId: number;
  reference: string;
  customerId: number;
  billerName: string;
  billAmount: string;
  totalAmount: string;
  status: 'Completed' | 'Failed' | 'Unknown';
  phoneNumber: string;
  emailAddress: string;
  message: string;
  occurredAt: string;
}
