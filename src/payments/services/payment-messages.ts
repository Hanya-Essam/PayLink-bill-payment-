import { Payment } from '../entities/payment.entity.js';

type MessageTemplate = (payment: Payment) => string;

// One message template per payment event. The same text goes by SMS, e-mail and push.
export const PAYMENT_MESSAGES: Record<
  'completed' | 'failed' | 'unknown',
  MessageTemplate
> = {
  completed: (payment) =>
    `Your ${payment.service.biller.name} payment ${payment.reference} of ${payment.totalAmount} EGP is complete.`,

  // Hard case 3: the customer is told why the payment failed.
  failed: (payment) =>
    `Your ${payment.service.biller.name} payment ${payment.reference} failed: ` +
    `${payment.failureReason ?? 'the biller refused it'}. ${payment.totalAmount} EGP is back in your wallet.`,

  // Hard case 2: the customer is told it is being processed and the money stays held.
  unknown: (payment) =>
    `Your ${payment.service.biller.name} payment ${payment.reference} is being processed. ` +
    `${payment.totalAmount} EGP stays held until ${payment.service.biller.name} confirms.`,
};
