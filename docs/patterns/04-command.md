# 4. Command: really re-ask the biller about Unknown payments

**Folder:** `src/payments/commands/` and `src/payments/services/payment-retry.service.ts`

## Problem
Hard case 2: ElectroCo takes 12 seconds, PayLink gives up after 10, and the payment becomes
**Unknown** with the money still held. FR-13 says an Unknown payment *is re-queried by the
retry rules*. ElectroCo may in fact have received the money, so PayLink must ask it.

## Code before
The retry job ran every minute, but it only counted retries and planned the next one. It
never asked the biller anything:

```ts
@Cron(CronExpression.EVERY_MINUTE)
async retryUnknownPayments(): Promise<void> {
  const now = new Date();
  const payments = await this.payments.find({
    where: { status: PaymentStatus.UNKNOWN, nextRetryAt: LessThanOrEqual(now) },
    relations: { customer: true, agent: true, service: true },
  });

  for (const payment of payments) {
    payment.retryCount += 1;
    payment.nextRetryAt =
      payment.retryCount === 1
        ? new Date((payment.unknownAt ?? now).getTime() + 5 * 60_000)
        : payment.retryCount === 2
          ? new Date((payment.unknownAt ?? now).getTime() + 15 * 60_000)
          : null;
    await this.payments.save(payment);
    // ... history and audit rows
  }
}
```

## AI prompt and answer
**Tool:** Claude.
**Prompt (summary):** make the retries really re-ask the biller, using the Command pattern
and TDD. Add a "did you receive payment X?" query to the mock billers and adapters first.

**Answer (summary):** a `query(reference)` method on every adapter (answers `CONFIRMED`,
`REFUSED`, `PENDING`, `NOT_FOUND` or `UNREACHABLE`); a `Command` interface; a
`RequeryPaymentCommand` per Unknown payment; a `CommandInvoker` that runs the commands and
keeps going when one fails; the old scheduling code moved into `scheduleNextRetry`.

## Our critique
- **Wrong:** the AquaCo query test failed with a 5-second timeout, because AquaCo is slow on
  purpose (2 to 4 s per call and the test makes several calls). We raised that test's
  timeout to 15 s.
- **Risky:** the tests start the mock billers only if port 4001 is free. An old mock that was
  still running (without the new query routes) made tests fail until we stopped it.
- **Risky:** the invoker runs commands one after another. That is fine for a few Unknown
  payments, but slow if there are hundreds, because AquaCo alone takes seconds per call.
- **Good:** Hussein's retry timing (5 and 15 minutes, stop after 3) was kept unchanged; it
  now only runs when the biller has no final answer.

## Final code
```ts
export class RequeryPaymentCommand implements Command {
  readonly name: string;

  constructor(
    private readonly payment: Payment,
    private readonly billers: Pick<BillerIntegrationService, 'queryPayment'>,
    private readonly resolve: Pick<ResolvePaymentUsecase, 'complete' | 'fail'>,
    private readonly scheduleNext: (payment: Payment) => Promise<void>,
  ) {
    this.name = `requery:${payment.reference}`;
  }

  async execute(): Promise<void> {
    const answer = await this.billers.queryPayment(this.payment.service.biller.name, this.payment.reference);
    if (answer === 'CONFIRMED') {
      await this.resolve.complete(this.payment.id);
      return;
    }
    if (answer === 'REFUSED') {
      await this.resolve.fail(this.payment.id, 'The biller did not accept the payment');
      return;
    }
    await this.scheduleNext(this.payment);
  }
}
```

The retry job now builds one command per due payment and hands them to the invoker:

```ts
const commands = payments.map(
  (payment) =>
    new RequeryPaymentCommand(payment, this.billers, this.resolvePayment, (p) =>
      this.scheduleNextRetry(p, now),
    ),
);
await this.invoker.run(commands);
```

**Tests:** `requery-payment.command.spec.ts`, `payment-retry.service.spec.ts`,
`adapters-query.spec.ts`. TDD commits: `test: payment re-query command (TDD red)`,
`feat: payment re-query command (TDD green)`, `refactor: retries use the Command pattern`.
