import { describe, expect, it, vi } from 'vitest';
import { PaymentEventsPublisher } from './payment-events.publisher.js';

const payment = {
  id: 9,
  reference: 'PAY-9',
  customer: { id: 1, phoneNumber: '+201011111111', email: 'sara@paylink.eg' },
  service: { biller: { name: 'AquaCo' } },
  billAmount: '120.50',
  totalAmount: '123.00',
  failureReason: 'The amount is higher than your water bill',
};

describe('PaymentEventsPublisher', () => {
  it.each([
    [
      'completed',
      'payment.completed',
      'Completed',
      'Your AquaCo payment PAY-9 of 123.00 EGP is complete.',
    ],
    [
      'failed',
      'payment.failed',
      'Failed',
      'Your AquaCo payment PAY-9 failed: The amount is higher than your water bill. 123.00 EGP is back in your wallet.',
    ],
    [
      'unknown',
      'payment.unknown',
      'Unknown',
      'Your AquaCo payment PAY-9 is being processed. 123.00 EGP stays held until AquaCo confirms.',
    ],
  ] as const)(
    '%s publishes %s with everything Notifications and Reconciliation need',
    async (method, topic, status, message) => {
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
    },
  );

  it('a broker problem never breaks the payment (the event is logged as lost)', async () => {
    const bus = {
      publish: vi.fn().mockRejectedValue(new Error('broker down')),
    };

    await expect(
      new PaymentEventsPublisher(bus as never).completed(payment as never),
    ).resolves.toBeUndefined();
  });
});
