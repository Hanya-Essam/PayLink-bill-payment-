import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Notification,
  NotificationChannel,
  NotificationStatus,
} from '../entities/notification.entity.js';
import { NotificationProvider } from '../providers/notification-provider.interface.js';
import { EmailNotificationProvider } from '../providers/email-notification.provider.js';
import { PushNotificationProvider } from '../providers/push-notification.provider.js';
import { MockSmsNotificationProvider } from '../providers/mock-sms-notification.provider.js';

const MAX_SMS_OR_EMAIL_ATTEMPTS = 4;

@Injectable()
export class AttemptNotificationDeliveryUsecase {
  private readonly providers = new Map<
    NotificationChannel,
    NotificationProvider
  >();

  constructor(
    @InjectRepository(Notification)
    private readonly notifications: Repository<Notification>,
    smsProvider: MockSmsNotificationProvider,
    emailProvider: EmailNotificationProvider,
    pushProvider: PushNotificationProvider,
  ) {
    this.providers.set(NotificationChannel.SMS, smsProvider);
    this.providers.set(NotificationChannel.EMAIL, emailProvider);
    this.providers.set(NotificationChannel.PUSH, pushProvider);
  }

  async execute(notification: Notification): Promise<Notification> {
    const provider = this.providers.get(notification.channel);
    if (!provider) {
      notification.status = NotificationStatus.UNDELIVERED;
      notification.attempts += 1;
      return this.notifications.save(notification);
    }

    const maxAttempts =
      notification.channel === NotificationChannel.PUSH
        ? 1
        : MAX_SMS_OR_EMAIL_ATTEMPTS;

    while (notification.attempts < maxAttempts) {
      notification.attempts += 1;
      try {
        const result = await provider.deliver(
          notification.recipient,
          notification.message,
        );
        if (result.delivered) {
          notification.status = NotificationStatus.SENT;
          notification.lastError = null;
          return this.notifications.save(notification);
        }
        notification.lastError =
          result.error ?? 'Notification provider rejected delivery';
      } catch {
        notification.lastError = 'Notification provider request failed';
      }
    }

    notification.status = NotificationStatus.UNDELIVERED;
    return this.notifications.save(notification);
  }
}
