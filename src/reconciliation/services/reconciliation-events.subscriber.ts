import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { EventBus } from '../../events/event-bus.js';
import { ALL_PAYMENT_EVENTS, PaymentEvent } from '../../events/payment-events.js';
import { RecordPaymentOutcomeUsecase } from '../usecases/record-payment-outcome.usecase.js';

@Injectable()
export class ReconciliationEventsSubscriber implements OnApplicationBootstrap {
  constructor(
    private readonly bus: EventBus,
    private readonly recordOutcome: RecordPaymentOutcomeUsecase,
  ) {}

  onApplicationBootstrap(): Promise<void> {
    return this.bus.subscribe<PaymentEvent>('reconciliation', ALL_PAYMENT_EVENTS, (event) =>
      this.recordOutcome.execute(event),
    );
  }
}
