import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  Notification,
  NotificationChannel,
} from '../entities/notification.entity.js';
import { PaymentLifecycleEvent } from '../events/payment-lifecycle.event.js';
import {
  PAYMENT_COMPLETED_EVENT,
  PAYMENT_FAILED_EVENT,
  PAYMENT_UNKNOWN_EVENT,
} from '../services/payment-notification-publisher.js';
import { SendNotificationUsecase } from '../usecases/send-notification.usecase.js';
import { PaymentLifecycleObserver } from './payment-lifecycle-observer.interface.js';

@Injectable()
export class PushPaymentNotificationObserver implements PaymentLifecycleObserver {
  constructor(private readonly sendNotification: SendNotificationUsecase) {}

  @OnEvent(PAYMENT_COMPLETED_EVENT, { suppressErrors: true })
  @OnEvent(PAYMENT_FAILED_EVENT, { suppressErrors: true })
  @OnEvent(PAYMENT_UNKNOWN_EVENT, { suppressErrors: true })
  async handle(event: PaymentLifecycleEvent): Promise<Notification> {
    return this.sendNotification.execute({
      customerId: event.customerId,
      paymentId: event.paymentId,
      type: event.type,
      channel: NotificationChannel.PUSH,
      recipient: String(event.customerId),
      message: event.message,
    });
  }
}
