import { Body, Controller, Post } from '@nestjs/common';
import { TestNotificationEventDto } from './dtos/test-notification-event.dto.js';
import {
  Notification,
  NotificationType,
} from './entities/notification.entity.js';
import { PaymentLifecyclePublisher } from './services/payment-notification-publisher.js';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly paymentNotificationPublisher: PaymentLifecyclePublisher,
  ) {}

  @Post('test-event')
  async fireTestEvent(@Body() body: TestNotificationEventDto) {
    const event = {
      customerId: body.customerId,
      paymentId: body.paymentId,
      phoneNumber: body.phoneNumber,
      emailAddress: body.emailAddress,
      message: body.message,
    };

    const results = await this.paymentNotificationPublisher.testEvent(
      body.type,
      event,
    );

    return {
      eventType: body.type,
      published: true,
      deliveryResults: results.map((result) =>
        result instanceof Notification
          ? {
              channel: result.channel,
              status: result.status,
              attempts: result.attempts,
              error: result.lastError,
            }
          : {
              channel: 'UNKNOWN',
              status: 'NO_RESULT',
              attempts: 0,
              error: 'Observer did not return a delivery result',
            },
      ),
    };
  }
}
