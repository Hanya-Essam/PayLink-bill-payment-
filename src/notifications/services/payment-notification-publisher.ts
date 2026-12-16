import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationType } from '../entities/notification.entity.js';
import {
  PaymentLifecycleEvent,
  PaymentLifecycleInput,
} from '../events/payment-lifecycle.event.js';

export const PAYMENT_COMPLETED_EVENT = 'payment.completed';
export const PAYMENT_FAILED_EVENT = 'payment.failed';
export const PAYMENT_UNKNOWN_EVENT = 'payment.unknown';
// OBSERVABLE
@Injectable()
export class PaymentLifecyclePublisher {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  paymentCompleted(event: PaymentLifecycleInput): void {
    this.publish(
      PAYMENT_COMPLETED_EVENT,
      NotificationType.PAYMENT_COMPLETED,
      event,
    );
  }

  paymentFailed(event: PaymentLifecycleInput): void {
    this.publish(PAYMENT_FAILED_EVENT, NotificationType.PAYMENT_FAILED, event);
  }

  paymentUnknown(event: PaymentLifecycleInput): void {
    this.publish(
      PAYMENT_UNKNOWN_EVENT,
      NotificationType.PAYMENT_UNKNOWN,
      event,
    );
  }

  testEvent(
    type: PaymentLifecycleEvent['type'],
    event: PaymentLifecycleInput,
  ): Promise<unknown[]> {
    return this.eventEmitter.emitAsync(this.getEventName(type), {
      ...event,
      type,
    } satisfies PaymentLifecycleEvent);
  }

  private publish(
    eventName: string,
    type: PaymentLifecycleEvent['type'],
    event: PaymentLifecycleInput,
  ): void {
    this.eventEmitter.emit(eventName, {
      ...event,
      type,
    } satisfies PaymentLifecycleEvent);
  }

  private getEventName(type: PaymentLifecycleEvent['type']): string {
    switch (type) {
      case NotificationType.PAYMENT_COMPLETED:
        return PAYMENT_COMPLETED_EVENT;
      case NotificationType.PAYMENT_FAILED:
        return PAYMENT_FAILED_EVENT;
      case NotificationType.PAYMENT_UNKNOWN:
        return PAYMENT_UNKNOWN_EVENT;
    }
  }
}
