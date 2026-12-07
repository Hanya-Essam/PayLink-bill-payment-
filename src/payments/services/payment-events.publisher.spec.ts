import { describe, expect, it, vi } from 'vitest';
import { PaymentEventsPublisher } from './payment-events.publisher.js';

const payment = {
  id: 9,
  reference: 'PAY-9',
  customer: { id: 1, phoneNumber: '+201011111111', email: 'sara@paylink.eg' },
  service: { biller: { name: 'AquaCo' } },
  billAmount: '120.50',
  totalAmount: '123.00',
};

describe('PaymentEventsPublisher', () => {
  it.each([
    ['completed', 'payment.completed', 'Completed', 'Payment PAY-9 completed.'],
    ['failed', 'payment.failed', 'Failed', 'Payment PAY-9 failed. Held funds were released.'],
    ['unknown', 'payment.unknown', 'Unknown', 'Payment PAY-9 is still being processed.'],
  ] as const)('%s publishes %s with everything Notifications and Reconciliation need', async (method, topic, status, message) => {
    const bus = { publish: vi.fn() };

    await new PaymentEventsPublisher(bus as never)[method](payment as never);

    expect(bus.publish).toHaveBeenCalledWith(topic, {
      topic,
      paymentId: 9,
      reference: 'PAY-9',
      customerId: 1,
      billerName: 'AquaCo',
      billAmount: '120.50',
      totalAmount: '123.00',
      status,
      phoneNumber: '+201011111111',
      emailAddress: 'sara@paylink.eg',
      message,
      occurredAt: expect.any(String),
    });
  });

  it('a broker problem never breaks the payment (the event is logged as lost)', async () => {
    const bus = { publish: vi.fn().mockRejectedValue(new Error('broker down')) };

    await expect(new PaymentEventsPublisher(bus as never).completed(payment as never)).resolves.toBeUndefined();
  });
});
