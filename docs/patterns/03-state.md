# 3. State: the payment life cycle

**File:** `src/payments/state/payment-state.ts`

## Problem
FR-11: *a payment follows the life cycle in section 2.5 and no other transitions.*

```
Initiated → FundsHeld → SentToBiller → Completed
    ↓                        ↓
 Rejected               Unknown → Completed / Failed
                             ↓
                          Failed → Refunded
```

The rules about which status may follow which were repeated as long `if` checks in several
places. Nothing stopped code from setting an illegal status, for example `Completed → Failed`.

## Code before
`resolve-payment.usecase.ts`, before the refactor:

```ts
private async transitionToCompleted(payment: Payment): Promise<PaymentResponseDto> {
  if (
    payment.status === PaymentStatus.COMPLETED ||
    payment.status === PaymentStatus.REJECTED ||
    payment.status === PaymentStatus.REFUNDED
  ) {
    return this.toResponse(payment);
  }
  if (
    payment.status !== PaymentStatus.SENT_TO_BILLER &&
    payment.status !== PaymentStatus.UNKNOWN &&
    payment.status !== PaymentStatus.FUNDS_HELD
  ) {
    return this.toResponse(payment);
  }
  // ...
}
```

The same kind of list was repeated for "failed", and statuses were set directly:
`payment.status = status;`

## AI prompt and answer
**Tool:** Claude.
**Prompt (summary):** add the State pattern to the payment life cycle using TDD: first a
failing test for every allowed and forbidden transition from section 2.5, then the code,
then refactor the use cases to use it.

**Answer (summary):** one class per status, each listing the statuses it may move to;
`canMoveTo()` and `moveTo()` (which throws `InvalidTransitionError`); a
`PaymentStateFactory.from(status)`; 19 tests.

## Our critique
- **Wrong instructions:** for the refactor, the AI gave a table where each replacement was
  several lines joined with "/". We typed it literally on one line, two tests failed
  ("Completed -> Completed") and lint warned. We fixed it with proper 3-line blocks.
- **Risky:** `moveTo()` throws an error for an illegal move. For callbacks that arrive
  twice (hard case 6) we must not crash, so in `resolve-payment.usecase.ts` we check
  `canMoveTo()` first and return the payment unchanged.
- **Trade-off:** adding a new status means editing two places: its class and the switch in
  `PaymentStateFactory`.

## Final code
```ts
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

class SentToBillerState extends PaymentState {
  readonly status = PaymentStatus.SENT_TO_BILLER;
  protected readonly next = [PaymentStatus.COMPLETED, PaymentStatus.FAILED, PaymentStatus.UNKNOWN];
}
```

Using it:

```ts
payment.status = PaymentStateFactory.from(payment.status).moveTo(PaymentStatus.FUNDS_HELD).status;
```

```ts
if (!PaymentStateFactory.from(payment.status).canMoveTo(PaymentStatus.COMPLETED)) {
  return this.toResponse(payment);
}
```

**Tests:** `payment-state.spec.ts` (19 tests). TDD commits: `test: payment states (TDD red)`,
`feat: payment states (TDD green)`, `refactor: payments use the State pattern (TDD refactor)`.
