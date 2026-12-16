# 5. Chain of Responsibility: fraud checks

**Folder:** `src/fraud/`

## Problem
Before money is held, every payment goes through fraud checks (brief section 2, step 4, and
section 3.1: *"daily limit, velocity and blocked-account checks as a chain of rules"*):

1. amount between 5 and 10,000 EGP
2. account not blocked
3. daily limit: 5,000 EGP basic, 30,000 EGP verified
4. velocity: more than 5 payments in 60 seconds blocks the account for 10 minutes

The first failed check must stop the payment with a clear reason (FR-18, FR-19).

## Code before
All four checks were mixed in one 56-line private function inside
`initiate-payment.usecase.ts` (shortened):

```ts
private async getRejectionReason(customer: Customer, payment: Payment): Promise<string | null> {
  const amountMinor = parseDecimalToMinorUnits(payment.billAmount);
  if (amountMinor < 500n) {
    return 'Payment amount must be at least 5.00 EGP';
  }
  if (amountMinor > 1_000_000n) {
    return 'Payment amount must not exceed 10,000.00 EGP';
  }
  if (customer.isBlocked) {
    if (customer.blockedUntil && customer.blockedUntil > new Date()) {
      return 'Customer account is temporarily blocked';
    }
    customer.isBlocked = false;
    customer.blockedUntil = null;
    await this.customers.save(customer);
  }
  // ... daily total query and the 5,000 / 30,000 check
  // ... count of payments in the last 60 s and the 10-minute block
  return null;
}
```

Adding a rule meant editing Payments, and no rule could be tested on its own.

## AI prompt and answer
**Tool:** Claude.
**Prompt (summary):** move the fraud checks out of Payments into their own Fraud module as a
Chain of Responsibility, using TDD (tests first), and keep the behaviour exactly the same.

**Answer (summary):** an abstract `FraudRule` with `setNext()` and `check()`; four rule
classes; a `FraudService` that links them (amount → blocked → daily limit → velocity); a
`FraudModule` that exports only `FraudService`; 19 tests; Payments calls `fraud.check()`.

## Our critique
- **Wrong (copied an old bug):** the AI kept the original blocked-account logic exactly.
  When support blocks an account, `blockedUntil` is empty, and the old code treated that
  as "the block is over" and unblocked the customer at the next payment. We found this
  while adding the unblock endpoint (FR-21), tested it in the running app, and fixed the
  rule: no end time means "blocked by support".
- **Good:** the cheapest rule (amount) runs first, so a tiny payment is refused before any
  database query.
- **To watch:** the velocity rule counts the current payment too, because it is saved before
  the checks run. We kept "more than 5" from the original code; the team should confirm this
  matches the brief.
- **Fixed later:** the AI wrote the limits (5 to 10,000 EGP, daily limits, 5 payments a minute)
  as constants in the rule files. The brief says business rules belong in configuration, so
  we moved them to `.env` settings (`FRAUD_*`, read by `src/fraud/fraud-limits.ts`).

## Final code
```ts
export abstract class FraudRule {
  private next: FraudRule | null = null;

  setNext(rule: FraudRule): FraudRule {
    this.next = rule;
    return rule;
  }

  async check(request: FraudCheckRequest): Promise<FraudDecision> {
    const reason = await this.evaluate(request);
    if (reason) {
      return { allowed: false, reason };
    }
    return this.next ? this.next.check(request) : { allowed: true };
  }

  protected abstract evaluate(request: FraudCheckRequest): Promise<string | null>;
}
```

Building the chain (`fraud.service.ts`):

```ts
amountRange.setNext(blockedAccount).setNext(dailyLimit).setNext(velocity);
this.chain = amountRange;
```

Payments now only asks:

```ts
const decision = await this.fraud.check(customer, payment.billAmount, payment.totalAmount);
if (!decision.allowed) {
  return this.reject(payment, decision.reason);
}
```

**Tests:** `fraud-rules.spec.ts`, `fraud.service.spec.ts`. TDD commits:
`test: fraud checks (TDD red)`, `feat: fraud checks as a chain of rules (TDD green)`,
`refactor: payments use the fraud chain (TDD refactor)`.
