import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Notification,
  NotificationChannel,
  NotificationStatus,
  NotificationType,
} from '../entities/notification.entity.js';
import { AttemptNotificationDeliveryUsecase } from './attempt-notification-delivery.usecase.js';

export interface SendNotificationInput {
  customerId: number;
  paymentId: number;
  type: NotificationType;
  channel: NotificationChannel;
  recipient: string;
  message: string;
}

@Injectable()
export class SendNotificationUsecase {
  constructor(
    @InjectRepository(Notification)
    private readonly notifications: Repository<Notification>,
    private readonly attemptDeliveryUsecase: AttemptNotificationDeliveryUsecase,
  ) {}

  async execute(input: SendNotificationInput): Promise<Notification> {
    const notification = this.notifications.create({
      paymentId: input.paymentId,
      customerId: input.customerId,
      type: input.type,
      channel: input.channel,
      recipient: input.recipient,
      message: input.message,
      status: NotificationStatus.PENDING,
      attempts: 0,
      lastError: null,
    });
    await this.notifications.save(notification);
    return this.attemptDeliveryUsecase.execute(notification);
  }
}
