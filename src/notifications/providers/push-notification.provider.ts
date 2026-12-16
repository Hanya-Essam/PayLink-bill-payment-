import { Injectable, Logger } from '@nestjs/common';
import { NotificationChannel } from '../entities/notification.entity.js';
import {
  NotificationProvider,
  NotificationProviderResult,
} from './notification-provider.interface.js';

@Injectable()
export class PushNotificationProvider implements NotificationProvider {
  readonly channel = NotificationChannel.PUSH;
  private readonly logger = new Logger(PushNotificationProvider.name);

  async deliver(
    recipient: string,
    message: string,
  ): Promise<NotificationProviderResult> {
    this.logger.log(`Push notification accepted for ${recipient}: ${message}`);
    return { delivered: true };
  }
}
