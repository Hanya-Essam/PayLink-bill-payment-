import { NotificationChannel } from '../entities/notification.entity.js';

export interface NotificationProviderResult {
  delivered: boolean;
  error?: string;
}

export interface NotificationProvider {
  readonly channel: NotificationChannel;
  deliver(recipient: string, message: string): Promise<NotificationProviderResult>;
}
