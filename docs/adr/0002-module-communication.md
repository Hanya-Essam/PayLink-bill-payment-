# ADR 0002: How modules communicate

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** PayLink team (drafted by Hanya with Claude)

## Context
Modules talk to each other in two different situations:

1. **Payments needs an answer right now** to continue: the fee (Fees), whether the payment is
   safe (Fraud), whether the money could be held (Wallets), what the biller said (Biller
   Integration).
2. **Other modules react after a payment ends** and Payments does not need their answer:
   sending SMS, push and e-mail (Notifications), and keeping a record for the nightly
   settlement check (Reconciliation).

Before this decision, Payments called the Notifications module directly through an
in-process `EventEmitter2`. So Payments depended on Notifications, and an event was lost if
the app stopped before the SMS was sent.

## Options for the "reaction" case

| | Option A: direct method calls | Option B: in-process event emitter (before) | **Option C: RabbitMQ topic exchange (chosen)** | Option D: Kafka |
|---|---|---|---|---|
| Payments depends on the listener | Yes | Yes (same process, same module import) | **No**: only on the event contract | No |
| Slow listener slows the payment | Yes | No (fire and forget) | No | No |
| Event survives a restart or a crash of the listener | No | No | **Yes**: durable queue, message waits until acknowledged | Yes |
| Each listener gets its own copy | n/a | Yes | Yes: one queue per listener (`notifications`, `reconciliation`) | Yes (consumer groups) |
| Effort to run in docker compose | None | None | One container (`rabbitmq:3-management-alpine`) | Kafka + its controller, heavier |

## Decision
- **Answers needed now:** direct calls to the other module's public service
  (`FeesService`, `FraudService`, `WalletLedgerService`, `BillerIntegrationService`). This is
  simple and keeps the money flow in one place.
- **Reactions:** **events on RabbitMQ (Option C).** Payments publishes to the topic exchange
  `paylink.events` with routing keys `payment.completed`, `payment.failed` and
  `payment.unknown`. Notifications and Reconciliation each bind their own durable queue.
  A message is acknowledged only after the listener finishes; a failing message is rejected
  and logged.
- The bus is behind an `EventBus` interface (`src/events/event-bus.ts`). With
  `EVENT_BUS_URL` set (docker compose), it uses RabbitMQ. Without it (unit tests, quick local
  runs) it uses an in-memory bus with the same behaviour.

## Consequences
- **Good:** Payments no longer imports the Notifications module. Adding a new listener (for
  example, an analytics module) is one new subscriber, with no change in Payments.
- **Good:** if Notifications is down, payment events wait in its queue and are sent later.
- **Bad:** events are asynchronous, so the SMS and the reconciliation record arrive a moment
  after the payment answer, not at the same time.
- **Risk (accepted for now):** the payment is saved first and the event is published after. If
  RabbitMQ is down at that exact moment, the event is logged as lost and not retried. The
  proper fix is a transactional outbox table (write the event in the same database
  transaction, publish it later). We note this as future work.
- **Risk:** a message that fails is not retried by RabbitMQ (no dead-letter queue yet).
  Notifications already retries SMS and e-mail itself (FR-23).
