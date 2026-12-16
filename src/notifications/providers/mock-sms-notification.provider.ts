import { Injectable } from '@nestjs/common';
import { NotificationChannel } from '../entities/notification.entity.js';
import {
  NotificationProvider,
  NotificationProviderResult,
} from './notification-provider.interface.js';

@Injectable()
export class MockSmsNotificationProvider implements NotificationProvider {
  readonly channel = NotificationChannel.SMS;

  async deliver(
    _recipient: string,
    _message: string,
  ): Promise<NotificationProviderResult> {
    return { delivered: true };
  }
}
