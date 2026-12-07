import { PaymentStatus } from '../entities/payment.entity.js';

export class InvalidTransitionError extends Error {
  constructor(from: PaymentStatus, to: PaymentStatus) {
    super(`Transition not allowed: ${from} -> ${to}`);
  }
}

// State pattern: each state lists only the statuses it may move to (brief 2.5).
export abstract class PaymentState {
  abstract readonly status: PaymentStatus;
  protected abstract readonly next: PaymentStatus[];
  readonly isFinal: boolean = false;

  canMoveTo(target: PaymentStatus): boolean {
    return this.next.includes(target);
  }

  moveTo(target: PaymentStatus): PaymentState {
    if (!this.canMoveTo(target)) {
      throw new InvalidTransitionError(this.status, target);
    }
    return PaymentStateFactory.from(target);
  }
}

class InitiatedState extends PaymentState {
  readonly status = PaymentStatus.INITIATED;
  protected readonly next = [PaymentStatus.FUNDS_HELD, PaymentStatus.REJECTED];
}

class FundsHeldState extends PaymentState {
  readonly status = PaymentStatus.FUNDS_HELD;
  protected readonly next = [PaymentStatus.SENT_TO_BILLER];
}

class SentToBillerState extends PaymentState {
  readonly status = PaymentStatus.SENT_TO_BILLER;
  protected readonly next = [PaymentStatus.COMPLETED, PaymentStatus.FAILED, PaymentStatus.UNKNOWN];
}

class UnknownState extends PaymentState {
  readonly status = PaymentStatus.UNKNOWN;
  protected readonly next = [PaymentStatus.COMPLETED, PaymentStatus.FAILED];
}

class FailedState extends PaymentState {
  readonly status = PaymentStatus.FAILED;
  protected readonly next = [PaymentStatus.REFUNDED];
}

class CompletedState extends PaymentState {
  readonly status = PaymentStatus.COMPLETED;
  protected readonly next: PaymentStatus[] = [];
  override readonly isFinal = true;
}

class RejectedState extends PaymentState {
  readonly status = PaymentStatus.REJECTED;
  protected readonly next: PaymentStatus[] = [];
  override readonly isFinal = true;
}

class RefundedState extends PaymentState {
  readonly status = PaymentStatus.REFUNDED;
  protected readonly next: PaymentStatus[] = [];
  override readonly isFinal = true;
}

export class PaymentStateFactory {
  static from(status: PaymentStatus): PaymentState {
    switch (status) {
      case PaymentStatus.INITIATED: return new InitiatedState();
      case PaymentStatus.FUNDS_HELD: return new FundsHeldState();
      case PaymentStatus.SENT_TO_BILLER: return new SentToBillerState();
      case PaymentStatus.COMPLETED: return new CompletedState();
      case PaymentStatus.FAILED: return new FailedState();
      case PaymentStatus.UNKNOWN: return new UnknownState();
      case PaymentStatus.REJECTED: return new RejectedState();
      case PaymentStatus.REFUNDED: return new RefundedState();
    }
  }
}