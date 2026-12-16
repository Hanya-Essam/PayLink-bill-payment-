# Quality analysis: performance, availability, modifiability

This page looks at our choice (modular monolith + RabbitMQ events for Notifications and
Reconciliation, ADRs 0001 to 0003) against three quality attributes.

## Performance
- **What decides the speed of a payment:** the biller, not PayLink. ElectroCo answers in under
  a second, AquaCo takes 2 to 4 seconds (brief section 2.3), and we stop waiting after
  10 seconds (`BILLER_TIMEOUT_MS`), after which the payment becomes Unknown (hard case 2).
- **Inside PayLink:** one payment is a few database queries (idempotency check, fee quote,
  fraud checks, ledger hold, status history) in one process, with no network hops between
  modules.
- **Events do not slow the payment:** sending SMS, push and e-mail used to run inside the same
  process. Now Payments only publishes a small JSON message to RabbitMQ and answers the
  customer. Slow e-mail sending no longer adds to the payment time.
- **Known limits:** the fraud daily-limit check sums the customer's payments of the day on
  every payment; the retry job re-queries Unknown payments one after another. Both are fine
  for our volume. With many customers we would add an index on
  `payments(customerId, createdAt)` and run re-queries in parallel.

## Availability
- **Single point of failure:** the app and PostgreSQL. If either stops, no payment can be
  made. This is the main cost of a monolith.
- **Better than before:**
  - If the SMS or e-mail provider is down, the payment still completes; notifications are
    retried and then marked undelivered (hard case 5).
  - If the Notifications or Reconciliation listener fails, its events wait in its durable
    RabbitMQ queue and are delivered when it is back.
  - If a biller is slow or down, the payment becomes Unknown, money stays held, and the
    Command-based retry job asks the biller again later (hard case 2).
  - The app waits for RabbitMQ to be healthy before starting (docker compose health check)
    and retries the connection up to 10 times.
- **Accepted risk:** if RabbitMQ is down at the exact moment a payment finishes, that event is
  logged and lost (no outbox yet, see ADR 0002).

## Modifiability
| Change | What we have to touch |
|---|---|
| A new biller (hard case 8) | One new adapter file, one line in `biller-registry.ts`, its URL in `.env`, then the admin adds it with `POST /billers`. Proven by `hard-case-8.spec.ts`. |
| ElectroCo API v2 (change request) | Only `electroco.adapter.ts` (Adapter pattern). |
| A new fee rule | One new strategy class in `src/fees/strategies/` (Strategy pattern). |
| A new fraud rule | One new rule class and one `setNext` in `fraud.service.ts` (Chain of Responsibility). |
| A different fraud limit (for example the daily limit) | Only `.env` (`FRAUD_*` settings) and a restart; no code change. |
| A new table or column | The entity, then a generated migration in `src/database/migrations`. |
| A new reaction to payments (for example analytics) | One new subscriber on the event bus; Payments is unchanged. |
| A new payment status | The state class and `PaymentStateFactory` (State pattern), plus the use cases that use it. |

**Evidence:** 322 unit tests (93% line coverage) and 12 integration tests that run the whole
app against a real PostgreSQL and the mock billers, all run by the pipeline on every push;
TDD history for three features (fraud chain, hard case 8 biller registry, re-query command).
