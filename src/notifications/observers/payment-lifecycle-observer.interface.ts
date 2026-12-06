import { Notification } from '../entities/notification.entity.js';
import { PaymentLifecycleEvent } from '../events/payment-lifecycle.event.js';
// OBSERVER INTERFACE
export interface PaymentLifecycleObserver {
  handle(event: PaymentLifecycleEvent): Promise<Notification>;
}
