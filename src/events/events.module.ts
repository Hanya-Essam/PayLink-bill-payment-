import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventBus } from './event-bus.js';
import { InMemoryEventBus } from './in-memory-event-bus.js';
import { RabbitMqEventBus } from './rabbitmq-event-bus.js';

@Global()
@Module({
  providers: [
    {
      provide: EventBus,
      inject: [ConfigService],
      useFactory: (config: ConfigService): EventBus => {
        const url = config.get<string>('eventBusUrl');
        return url ? new RabbitMqEventBus(url) : new InMemoryEventBus();
      },
    },
  ],
  exports: [EventBus],
})
export class EventsModule {}
