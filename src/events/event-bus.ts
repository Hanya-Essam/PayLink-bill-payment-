export type EventHandler<T> = (event: T) => Promise<void>;

export abstract class EventBus {
  abstract publish<T extends object>(topic: string, event: T): Promise<void>;

  abstract subscribe<T>(queue: string, topics: string[], handler: EventHandler<T>): Promise<void>;
}
