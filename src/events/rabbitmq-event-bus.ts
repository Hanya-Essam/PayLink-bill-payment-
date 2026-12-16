import { Logger, OnApplicationShutdown } from '@nestjs/common';
import { connect, type Channel, type ChannelModel } from 'amqplib';
import { EventBus, EventHandler } from './event-bus.js';

const EXCHANGE = 'paylink.events';
const CONNECT_ATTEMPTS = 10;
const RETRY_DELAY_MS = 2000;

export class RabbitMqEventBus extends EventBus implements OnApplicationShutdown {
  private readonly logger = new Logger(RabbitMqEventBus.name);
  private connection: ChannelModel | null = null;
  private channel: Promise<Channel> | null = null;

  constructor(
    private readonly url: string,
    private readonly connectTo: typeof connect = connect,
  ) {
    super();
  }

  async publish<T extends object>(topic: string, event: T): Promise<void> {
    const channel = await this.getChannel();
    channel.publish(EXCHANGE, topic, Buffer.from(JSON.stringify(event)), {
      persistent: true,
      contentType: 'application/json',
    });
  }

  async subscribe<T>(queue: string, topics: string[], handler: EventHandler<T>): Promise<void> {
    const channel = await this.getChannel();
    await channel.assertQueue(queue, { durable: true });
    for (const topic of topics) {
      await channel.bindQueue(queue, EXCHANGE, topic);
    }
    await channel.consume(queue, (message) => {
      if (!message) {
        return;
      }
      handler(JSON.parse(message.content.toString()) as T)
        .then(() => channel.ack(message))
        .catch((error: unknown) => {
          this.logger.error(`${queue} failed on ${message.fields.routingKey}: ${String(error)}`);
          channel.nack(message, false, false);
        });
    });
    this.logger.log(`Queue ${queue} listens to ${topics.join(', ')}`);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.connection?.close();
  }

  private getChannel(): Promise<Channel> {
    this.channel ??= this.open();
    return this.channel;
  }

  private async open(): Promise<Channel> {
    for (let attempt = 1; ; attempt += 1) {
      try {
        this.connection = await this.connectTo(this.url);
        const channel = await this.connection.createChannel();
        await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
        this.logger.log('Connected to RabbitMQ');
        return channel;
      } catch (error) {
        if (attempt >= CONNECT_ATTEMPTS) {
          this.channel = null;
          throw error;
        }
        this.logger.warn(`RabbitMQ not ready (attempt ${attempt}), retrying`);
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      }
    }
  }
}
