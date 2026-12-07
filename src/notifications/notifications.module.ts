import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from './entities/notification.entity.js';
import { NotificationsController } from './notifications.controller.js';
import { EmailNotificationProvider } from './providers/email-notification.provider.js';
import { PushNotificationProvider } from './providers/push-notification.provider.js';
import { MockSmsNotificationProvider } from './providers/mock-sms-notification.provider.js';
import { AttemptNotificationDeliveryUsecase } from './usecases/attempt-notification-delivery.usecase.js';
import { SendNotificationUsecase } from './usecases/send-notification.usecase.js';
import { SmsPaymentNotificationObserver } from './observers/sms-payment-notification.observer.js';
import { PushPaymentNotificationObserver } from './observers/push-payment-notification.observer.js';
import { EmailPaymentNotificationObserver } from './observers/email-payment-notification.observer.js';
import { PaymentLifecyclePublisher } from './services/payment-notification-publisher.js';
import { PaymentEventsSubscriber } from './services/payment-events.subscriber.js';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    TypeOrmModule.forFeature([Notification]),
  ],
  controllers: [NotificationsController],
  providers: [
    MockSmsNotificationProvider,
    EmailNotificationProvider,
    PushNotificationProvider,
    AttemptNotificationDeliveryUsecase,
    SendNotificationUsecase,
    PaymentLifecyclePublisher,
    SmsPaymentNotificationObserver,
    PushPaymentNotificationObserver,
    EmailPaymentNotificationObserver,
    PaymentEventsSubscriber,
  ],
  exports: [PaymentLifecyclePublisher],
})
export class NotificationsModule {}
