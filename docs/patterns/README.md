# Design patterns in PayLink

Each pattern below solves a real problem we had. The five numbered ones have a full note
(problem, code before, AI prompt and answer, our critique, final code).

| # | Pattern | Problem it solves | Folder / files | Note |
|---|---------|-------------------|----------------|------|
| 1 | Adapter | Three billers speak three protocols (REST JSON, SOAP-style XML, async callbacks) | `src/biller-integration/adapters/` (`electroco.adapter.ts`, `aquaco.adapter.ts`, `topupnet.adapter.ts`), `src/biller-integration/interfaces/biller-adapter.interface.ts` | [01-adapter.md](01-adapter.md) |
| 2 | Factory (+ registry) | Choosing the right adapter by biller code, and adding a biller without editing existing code (hard case 8) | `src/biller-integration/adapters/biller-adapter.factory.ts`, `src/biller-integration/biller-registry.ts` | [02-factory.md](02-factory.md) |
| 3 | State | A payment may only move along the life cycle in brief section 2.5 (FR-11) | `src/payments/state/payment-state.ts` | [03-state.md](03-state.md) |
| 4 | Command | Unknown payments must really be re-queried at the biller, each retry as one unit of work (FR-13, hard case 2) | `src/payments/commands/` (`requery-payment.command.ts`, `command-invoker.ts`), `src/payments/services/payment-retry.service.ts` | [04-command.md](04-command.md) |
| 5 | Chain of Responsibility | Fraud checks (amount, blocked, daily limit, velocity) run in order and the first refusal stops the payment (FR-18, FR-19) | `src/fraud/rules/`, `src/fraud/fraud.service.ts` | [05-chain-of-responsibility.md](05-chain-of-responsibility.md) |
| – | Strategy | Each service has its own fee rule (fixed, percentage with minimum, tiered) | `src/fees/strategies/` | Written by Hussein |
| – | Observer | One payment event is sent to SMS, e-mail and push observers | `src/notifications/observers/`, `src/notifications/services/payment-notification-publisher.ts` | Written by Hussein |
