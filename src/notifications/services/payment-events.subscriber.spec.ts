import { describe, expect, it, vi } from 'vitest';
import { NotificationType } from '../entities/notification.entity.js';
import { PaymentEventsSubscriber } from './payment-events.subscriber.js';

const event = {
  paymentId: 9,
  reference: 'PAY-9',
  customerId: 1,
  billerName: 'AquaCo',
  billAmount: '120.50',
  totalAmount: '123.00',
  phoneNumber: '+201011111111',
  emailAddress: 'sara@paylink.eg',
  message: 'Payment PAY-9 failed. Held funds were released.',
  occurredAt: '2026-12-15T10:00:00.000Z',
};

describe('PaymentEventsSubscriber (Notifications listens to the bus)', () => {
  it('subscribes its own "notifications" queue to every payment event', async () => {
    const bus = { subscribe: vi.fn() };

    await new PaymentEventsSubscriber(bus as never, {} as never).onApplicationBootstrap();

    expect(bus.subscribe).toHaveBeenCalledWith(
      'notifications',
      ['payment.completed', 'payment.failed', 'payment.unknown'],
      expect.any(Function),
    );
  });

  it.each([
    ['payment.completed', 'payment.completed', NotificationType.PAYMENT_COMPLETED],
    ['payment.failed', 'payment.failed', NotificationType.PAYMENT_FAILED],
    ['payment.unknown', 'payment.unknown', NotificationType.PAYMENT_UNKNOWN],
  ] as const)('%s reaches the SMS, e-mail and push observers', async (topic, localEvent, type) => {
    const observers = { emitAsync: vi.fn() };

    await new PaymentEventsSubscriber({} as never, observers as never).handle({ ...event, topic, status: 'Failed' });

    expect(observers.emitAsync).toHaveBeenCalledWith(localEvent, {
      type,
      customerId: 1,
      paymentId: 9,
      phoneNumber: '+201011111111',
      emailAddress: 'sara@paylink.eg',
      message: 'Payment PAY-9 failed. Held funds were released.',
    });
  });
});
