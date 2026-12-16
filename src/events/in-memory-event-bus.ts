import { Logger } from '@nestjs/common';
import { EventBus, EventHandler } from './event-bus.js';

interface Subscription {
  queue: string;
  topics: string[];
  handler: EventHandler<unknown>;
}

export class InMemoryEventBus extends EventBus {
  private readonly logger = new Logger(InMemoryEventBus.name);
  private readonly subscriptions: Subscription[] = [];

  async publish<T extends object>(topic: string, event: T): Promise<void> {
    for (const subscription of this.subscriptions) {
      if (!subscription.topics.includes(topic)) {
        continue;
      }
      setImmediate(() => {
        subscription.handler(event).catch((error: unknown) => {
          this.logger.error(`${subscription.queue} failed on ${topic}: ${String(error)}`);
        });
      });
    }
  }

  async subscribe<T>(queue: string, topics: string[], handler: EventHandler<T>): Promise<void> {
    this.subscriptions.push({ queue, topics, handler: handler as EventHandler<unknown> });
  }
}
