import { describe, expect, it, vi } from 'vitest';
import { EventsModule } from './events.module.js';
import { InMemoryEventBus } from './in-memory-event-bus.js';
import { RabbitMqEventBus } from './rabbitmq-event-bus.js';

const flush = () => new Promise((resolve) => setImmediate(resolve));

describe('InMemoryEventBus', () => {
  it('delivers an event to every queue that listens to its topic', async () => {
    const bus = new InMemoryEventBus();
    const notifications = vi.fn().mockResolvedValue(undefined);
    const reconciliation = vi.fn().mockResolvedValue(undefined);
    await bus.subscribe('notifications', ['payment.completed'], notifications);
    await bus.subscribe('reconciliation', ['payment.completed', 'payment.failed'], reconciliation);

    await bus.publish('payment.completed', { reference: 'PAY-1' });
    await bus.publish('payment.failed', { reference: 'PAY-2' });
    await flush();

    expect(notifications.mock.calls).toEqual([[{ reference: 'PAY-1' }]]);
    expect(reconciliation.mock.calls).toEqual([[{ reference: 'PAY-1' }], [{ reference: 'PAY-2' }]]);
  });

  it('the publisher does not wait for, or fail because of, a broken subscriber', async () => {
    const bus = new InMemoryEventBus();
    await bus.subscribe('notifications', ['payment.completed'], () => Promise.reject(new Error('SMS down')));

    await expect(bus.publish('payment.completed', {})).resolves.toBeUndefined();
    await flush();
  });
});

function fakeBroker() {
  let consumer: ((message: unknown) => void) | undefined;
  const channel = {
    assertExchange: vi.fn(),
    assertQueue: vi.fn(),
    bindQueue: vi.fn(),
    publish: vi.fn(),
    consume: vi.fn((_queue: string, callback: (message: unknown) => void) => {
      consumer = callback;
    }),
    ack: vi.fn(),
    nack: vi.fn(),
  };
  const connection = { createChannel: vi.fn().mockResolvedValue(channel), close: vi.fn() };
  const connect = vi.fn().mockResolvedValue(connection);
  const deliver = (body: object) =>
    consumer?.({ content: Buffer.from(JSON.stringify(body)), fields: { routingKey: 'payment.completed' } });
  return { connect, connection, channel, deliver };
}

describe('RabbitMqEventBus', () => {
  it('publishes persistent JSON messages on the paylink.events topic exchange', async () => {
    const broker = fakeBroker();
    const bus = new RabbitMqEventBus('amqp://broker', broker.connect as never);

    await bus.publish('payment.completed', { reference: 'PAY-1' });

    expect(broker.channel.assertExchange).toHaveBeenCalledWith('paylink.events', 'topic', { durable: true });
    expect(broker.channel.publish).toHaveBeenCalledWith(
      'paylink.events',
      'payment.completed',
      Buffer.from('{"reference":"PAY-1"}'),
      { persistent: true, contentType: 'application/json' },
    );
  });

  it('each subscriber gets its own durable queue, bound to its topics', async () => {
    const broker = fakeBroker();
    const bus = new RabbitMqEventBus('amqp://broker', broker.connect as never);

    await bus.subscribe('reconciliation', ['payment.completed', 'payment.failed'], vi.fn());

    expect(broker.channel.assertQueue).toHaveBeenCalledWith('reconciliation', { durable: true });
    expect(broker.channel.bindQueue.mock.calls).toEqual([
      ['reconciliation', 'paylink.events', 'payment.completed'],
      ['reconciliation', 'paylink.events', 'payment.failed'],
    ]);
    expect(broker.connect).toHaveBeenCalledOnce();
  });

  it('a message is acknowledged only after the handler succeeds', async () => {
    const broker = fakeBroker();
    const bus = new RabbitMqEventBus('amqp://broker', broker.connect as never);
    const handler = vi.fn().mockResolvedValue(undefined);
    await bus.subscribe('notifications', ['payment.completed'], handler);

    broker.deliver({ reference: 'PAY-1' });
    await flush();

    expect(handler).toHaveBeenCalledWith({ reference: 'PAY-1' });
    expect(broker.channel.ack).toHaveBeenCalledOnce();
  });

  it('a failing handler rejects the message instead of crashing', async () => {
    const broker = fakeBroker();
    const bus = new RabbitMqEventBus('amqp://broker', broker.connect as never);
    await bus.subscribe('notifications', ['payment.completed'], () => Promise.reject(new Error('boom')));

    broker.deliver({ reference: 'PAY-1' });
    await flush();

    expect(broker.channel.nack).toHaveBeenCalledOnce();
    expect(broker.channel.ack).not.toHaveBeenCalled();
  });

  it('waits for RabbitMQ to start, then connects', async () => {
    vi.useFakeTimers();
    const broker = fakeBroker();
    broker.connect.mockRejectedValueOnce(new Error('ECONNREFUSED')).mockResolvedValueOnce(broker.connection);
    const bus = new RabbitMqEventBus('amqp://broker', broker.connect as never);

    const publishing = bus.publish('payment.completed', {});
    await vi.advanceTimersByTimeAsync(2000);
    await publishing;

    expect(broker.connect).toHaveBeenCalledTimes(2);
    expect(broker.channel.publish).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });

  it('closes the connection when the app stops', async () => {
    const broker = fakeBroker();
    const bus = new RabbitMqEventBus('amqp://broker', broker.connect as never);
    await bus.publish('payment.completed', {});

    await bus.onApplicationShutdown();

    expect(broker.connection.close).toHaveBeenCalledOnce();
  });
});

describe('EventsModule', () => {
  const factoryFor = () =>
    (Reflect.getMetadata('providers', EventsModule) as { useFactory: (config: unknown) => unknown }[])[0].useFactory;

  it('uses RabbitMQ when EVENT_BUS_URL is set (docker compose), in-memory otherwise', () => {
    expect(factoryFor()({ get: () => 'amqp://guest:guest@rabbitmq:5672' })).toBeInstanceOf(RabbitMqEventBus);
    expect(factoryFor()({ get: () => undefined })).toBeInstanceOf(InMemoryEventBus);
  });
});
