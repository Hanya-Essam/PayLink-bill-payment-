# ADR 0001: Architecture style

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** PayLink team (drafted by Hanya with Claude)

## Context
PayLink has at least 6 modules (Accounts and Wallet, Biller Catalog, Payment Processing,
Biller Integration, Fees and Commissions, Notifications) plus Fraud Checks and
Reconciliation. A payment touches many of them in one flow: fees, fraud checks, a wallet
hold, a biller call, then completion or refund. Money must never be lost or charged twice.

We are a team of students, we deploy on one laptop with docker compose, and we have a few
weeks. The brief asks us to start with a layered or hexagonal modular monolith, then move
Notifications and Reconciliation to an event-driven or service-based style.

## Options

| | Option A: classic layered monolith | **Option B: modular monolith (chosen)** | Option C: microservices |
|---|---|---|---|
| What | One app split by layer (controllers, services, repositories) for everything | One app, but split by **module**; each module has its own folder, use cases and a `*.service.ts` as its public interface | One service and database per module, talking over the network |
| Money safety | One database transaction is easy | One database transaction is easy | Needs sagas or two-phase commit for hold, pay and capture |
| Changing one area | Changes spread across layers | Changes stay inside one module folder | Changes stay inside one service |
| Running it | One process | One process (+ RabbitMQ for events) | Many processes, service discovery, many databases |
| Fits our team and time | Yes, but modules blur together | Yes | No: too much infrastructure for the gain |

## Decision
**Option B: a modular monolith in NestJS.** Each module is a NestJS module with its own
folder (`src/payments`, `src/wallets`, `src/fees`, `src/fraud`, ...), its use cases, and one
public service. Other modules only use that service.

We then **evolved Notifications and Reconciliation to an event-driven style**: Payments
publishes `payment.completed`, `payment.failed` and `payment.unknown` events to RabbitMQ,
and both modules react through their own queues (see ADR 0002).

## Consequences
- **Good:** the payment flow (hold → biller → capture or release) stays simple and safe in one
  process.
- **Good:** each module can be tested alone (313 tests, about 90% line coverage).
- **Good:** Notifications and Reconciliation could later be moved out into their own
  processes without changing Payments, because they already only listen to events.
- **Bad:** everything still deploys together; a crash in one module stops the whole app.
- **Bad:** module borders are kept by discipline, not by the compiler. Some modules still read
  another module's tables (listed in ADR 0003).
