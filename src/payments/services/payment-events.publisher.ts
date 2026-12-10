import { Injectable, Logger } from '@nestjs/common';
import { EventBus } from '../../events/event-bus.js';
import {
  PAYMENT_EVENTS,
  PaymentEvent,
  PaymentEventTopic,
} from '../../events/payment-events.js';
import { Payment } from '../entities/payment.entity.js';
import { PAYMENT_MESSAGES } from './payment-messages.js';

@Injectable()
export class PaymentEventsPublisher {
  private readonly logger = new Logger(PaymentEventsPublisher.name);

  constructor(private readonly bus: EventBus) {}

  completed(payment: Payment): Promise<void> {
    return this.publish(
      PAYMENT_EVENTS.COMPLETED,
      payment,
      'Completed',
      PAYMENT_MESSAGES.completed(payment),
    );
  }

  failed(payment: Payment): Promise<void> {
    return this.publish(
      PAYMENT_EVENTS.FAILED,
      payment,
      'Failed',
      PAYMENT_MESSAGES.failed(payment),
    );
  }

  unknown(payment: Payment): Promise<void> {
    return this.publish(
      PAYMENT_EVENTS.UNKNOWN,
      payment,
      'Unknown',
      PAYMENT_MESSAGES.unknown(payment),
    );
  }

  private async publish(
    topic: PaymentEventTopic,
    payment: Payment,
    status: PaymentEvent['status'],
    message: string,
  ): Promise<void> {
    const event: PaymentEvent = {
      topic,
      paymentId: payment.id,
      reference: payment.reference,
      customerId: payment.customer.id,
      billerName: payment.service.biller.name,
      billAmount: payment.billAmount,
      totalAmount: payment.totalAmount,
      status,
      phoneNumber: payment.customer.phoneNumber,
      emailAddress: payment.customer.email,
      message,
      occurredAt: new Date().toISOString(),
    };
    try {
      await this.bus.publish(topic, event);
    } catch (error) {
      this.logger.error(
        `Could not publish ${topic} for ${payment.reference}: ${String(error)}`,
      );
    }
  }
}
