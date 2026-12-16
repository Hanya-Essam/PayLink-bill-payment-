import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EventBus } from '../../events/event-bus.js';
import { ALL_PAYMENT_EVENTS, PAYMENT_EVENTS, PaymentEvent } from '../../events/payment-events.js';
import { NotificationType } from '../entities/notification.entity.js';
import { PaymentLifecycleEvent } from '../events/payment-lifecycle.event.js';
import {
  PAYMENT_COMPLETED_EVENT,
  PAYMENT_FAILED_EVENT,
  PAYMENT_UNKNOWN_EVENT,
} from './payment-notification-publisher.js';

const LOCAL_EVENTS = {
  [PAYMENT_EVENTS.COMPLETED]: [PAYMENT_COMPLETED_EVENT, NotificationType.PAYMENT_COMPLETED],
  [PAYMENT_EVENTS.FAILED]: [PAYMENT_FAILED_EVENT, NotificationType.PAYMENT_FAILED],
  [PAYMENT_EVENTS.UNKNOWN]: [PAYMENT_UNKNOWN_EVENT, NotificationType.PAYMENT_UNKNOWN],
} as const;

@Injectable()
export class PaymentEventsSubscriber implements OnApplicationBootstrap {
  constructor(
    private readonly bus: EventBus,
    private readonly observers: EventEmitter2,
  ) {}

  onApplicationBootstrap(): Promise<void> {
    return this.bus.subscribe<PaymentEvent>('notifications', ALL_PAYMENT_EVENTS, (event) => this.handle(event));
  }

  async handle(event: PaymentEvent): Promise<void> {
    const [localEvent, type] = LOCAL_EVENTS[event.topic];
    const lifecycleEvent: PaymentLifecycleEvent = {
      type,
      customerId: event.customerId,
      paymentId: event.paymentId,
      phoneNumber: event.phoneNumber,
      emailAddress: event.emailAddress,
      message: event.message,
    };
    await this.observers.emitAsync(localEvent, lifecycleEvent);
  }
}
