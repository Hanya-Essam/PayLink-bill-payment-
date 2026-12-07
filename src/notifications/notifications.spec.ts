import { describe, expect, it, vi } from 'vitest';
import {
  Notification,
  NotificationChannel,
  NotificationStatus,
  NotificationType,
} from './entities/notification.entity.js';
import { NotificationsController } from './notifications.controller.js';
import { EmailPaymentNotificationObserver } from './observers/email-payment-notification.observer.js';
import { PushPaymentNotificationObserver } from './observers/push-payment-notification.observer.js';
import { SmsPaymentNotificationObserver } from './observers/sms-payment-notification.observer.js';
import { MockSmsNotificationProvider } from './providers/mock-sms-notification.provider.js';
import { PushNotificationProvider } from './providers/push-notification.provider.js';
import {
  PAYMENT_COMPLETED_EVENT,
  PAYMENT_FAILED_EVENT,
  PAYMENT_UNKNOWN_EVENT,
  PaymentLifecyclePublisher,
} from './services/payment-notification-publisher.js';
import { AttemptNotificationDeliveryUsecase } from './usecases/attempt-notification-delivery.usecase.js';
import { SendNotificationUsecase } from './usecases/send-notification.usecase.js';

const input = {
  customerId: 1,
  paymentId: 7,
  phoneNumber: '+201000000000',
  emailAddress: 'h@paylink.eg',
  message: 'Your payment PAY-7 is complete',
};

function newNotification(channel: NotificationChannel): Notification {
  return Object.assign(new Notification(), {
    channel,
    recipient: 'someone',
    message: 'hello',
    status: NotificationStatus.PENDING,
    attempts: 0,
    lastError: null,
  });
}

function deliverySetup(sms: { deliver: ReturnType<typeof vi.fn> }) {
  const notifications = { save: vi.fn(async (row) => row) };
  const email = { deliver: vi.fn().mockResolvedValue({ delivered: true }) };
  const push = { deliver: vi.fn().mockResolvedValue({ delivered: false, error: 'no device' }) };
  const usecase = new AttemptNotificationDeliveryUsecase(notifications as never, sms as never, email as never, push as never);
  return { usecase, notifications, push };
}

describe('AttemptNotificationDeliveryUsecase', () => {
  it('a delivered SMS is marked SENT after one try', async () => {
    const sms = { deliver: vi.fn().mockResolvedValue({ delivered: true }) };

    const result = await deliverySetup(sms).usecase.execute(newNotification(NotificationChannel.SMS));

    expect(result).toMatchObject({ status: NotificationStatus.SENT, attempts: 1, lastError: null });
  });

  it('hard case 5: the SMS provider is down -> it is retried 4 times, then marked UNDELIVERED', async () => {
    const sms = { deliver: vi.fn().mockRejectedValue(new Error('provider down')) };

    const result = await deliverySetup(sms).usecase.execute(newNotification(NotificationChannel.SMS));

    expect(sms.deliver).toHaveBeenCalledTimes(4);
    expect(result).toMatchObject({
      status: NotificationStatus.UNDELIVERED,
      attempts: 4,
      lastError: 'Notification provider request failed',
    });
  });

  it('a retry can succeed after a failure', async () => {
    const sms = {
      deliver: vi
        .fn()
        .mockResolvedValueOnce({ delivered: false, error: 'busy' })
        .mockResolvedValueOnce({ delivered: true }),
    };

    const result = await deliverySetup(sms).usecase.execute(newNotification(NotificationChannel.SMS));

    expect(result).toMatchObject({ status: NotificationStatus.SENT, attempts: 2 });
  });

  it('a push is tried only once', async () => {
    const { usecase, push } = deliverySetup({ deliver: vi.fn() });

    const result = await usecase.execute(newNotification(NotificationChannel.PUSH));

    expect(push.deliver).toHaveBeenCalledOnce();
    expect(result).toMatchObject({ status: NotificationStatus.UNDELIVERED, lastError: 'no device' });
  });

  it('an unknown channel is marked UNDELIVERED at once', async () => {
    const result = await deliverySetup({ deliver: vi.fn() }).usecase.execute(newNotification('FAX' as NotificationChannel));

    expect(result).toMatchObject({ status: NotificationStatus.UNDELIVERED, attempts: 1 });
  });
});

describe('SendNotificationUsecase', () => {
  it('saves the notification as PENDING first, then tries to deliver it', async () => {
    const notifications = { create: vi.fn((row) => row), save: vi.fn() };
    const attempt = { execute: vi.fn(async (row) => ({ ...row, status: NotificationStatus.SENT })) };

    const result = await new SendNotificationUsecase(notifications as never, attempt as never).execute({
      customerId: 1,
      paymentId: 7,
      type: NotificationType.PAYMENT_COMPLETED,
      channel: NotificationChannel.SMS,
      recipient: '+201000000000',
      message: 'done',
    });

    expect(notifications.save).toHaveBeenCalledWith(expect.objectContaining({ status: NotificationStatus.PENDING, attempts: 0 }));
    expect(result.status).toBe(NotificationStatus.SENT);
  });
});

describe('Observers (one per channel)', () => {
  it.each([
    [SmsPaymentNotificationObserver, NotificationChannel.SMS, '+201000000000'],
    [EmailPaymentNotificationObserver, NotificationChannel.EMAIL, 'h@paylink.eg'],
    [PushPaymentNotificationObserver, NotificationChannel.PUSH, '1'],
  ])('%o sends on its own channel to the right recipient', async (Observer, channel, recipient) => {
    const send = { execute: vi.fn().mockResolvedValue('sent') };

    await new Observer(send as never).handle({ ...input, type: NotificationType.PAYMENT_FAILED });

    expect(send.execute).toHaveBeenCalledWith({
      customerId: 1,
      paymentId: 7,
      type: NotificationType.PAYMENT_FAILED,
      channel,
      recipient,
      message: input.message,
    });
  });
});

describe('PaymentLifecyclePublisher', () => {
  it.each([
    ['paymentCompleted', PAYMENT_COMPLETED_EVENT, NotificationType.PAYMENT_COMPLETED],
    ['paymentFailed', PAYMENT_FAILED_EVENT, NotificationType.PAYMENT_FAILED],
    ['paymentUnknown', PAYMENT_UNKNOWN_EVENT, NotificationType.PAYMENT_UNKNOWN],
  ] as const)('%s publishes %s', (method, eventName, type) => {
    const emitter = { emit: vi.fn() };

    new PaymentLifecyclePublisher(emitter as never)[method](input);

    expect(emitter.emit).toHaveBeenCalledWith(eventName, { ...input, type });
  });

  it.each([
    [NotificationType.PAYMENT_COMPLETED, PAYMENT_COMPLETED_EVENT],
    [NotificationType.PAYMENT_FAILED, PAYMENT_FAILED_EVENT],
    [NotificationType.PAYMENT_UNKNOWN, PAYMENT_UNKNOWN_EVENT],
  ] as const)('a test %s event waits for all observers', async (type, eventName) => {
    const emitter = { emitAsync: vi.fn().mockResolvedValue(['a', 'b']) };

    expect(await new PaymentLifecyclePublisher(emitter as never).testEvent(type, input)).toEqual(['a', 'b']);
    expect(emitter.emitAsync).toHaveBeenCalledWith(eventName, { ...input, type });
  });
});

describe('NotificationsController (test endpoint)', () => {
  it('reports each channel result', async () => {
    const sent = Object.assign(new Notification(), {
      channel: NotificationChannel.SMS,
      status: NotificationStatus.SENT,
      attempts: 1,
      lastError: null,
    });
    const publisher = { testEvent: vi.fn().mockResolvedValue([sent, undefined]) };

    const result = await new NotificationsController(publisher as never).fireTestEvent({
      ...input,
      type: NotificationType.PAYMENT_COMPLETED,
    });

    expect(result).toEqual({
      eventType: NotificationType.PAYMENT_COMPLETED,
      published: true,
      deliveryResults: [
        { channel: 'SMS', status: 'SENT', attempts: 1, error: null },
        { channel: 'UNKNOWN', status: 'NO_RESULT', attempts: 0, error: 'Observer did not return a delivery result' },
      ],
    });
  });
});

describe('Simple providers', () => {
  it('the mock SMS and the push provider always accept', async () => {
    expect(await new MockSmsNotificationProvider().deliver('+20', 'x')).toEqual({ delivered: true });
    expect(await new PushNotificationProvider().deliver('1', 'x')).toEqual({ delivered: true });
  });
});
