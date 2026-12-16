# ADR 0003: Who owns which data

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** PayLink team (drafted by Hanya with Claude)

## Context
All modules store data in PostgreSQL through TypeORM. If every module reads and writes every
table, a change to one table can break modules that nobody thought about, and we cannot
later move a module out of the monolith.

Money tables need strong consistency: the wallet hold, the payment status and the ledger
must agree.

## Options

| | Option A: shared database, any module uses any table | **Option B: one database, each table owned by one module (chosen)** | Option C: one database per module |
|---|---|---|---|
| Consistency for money | Easy (one transaction) | Easy (one transaction) | Hard: needs sagas between databases |
| Coupling | High: hidden dependencies everywhere | Low for writes; reads of other tables are listed and limited | Lowest |
| Running it | One container | One container | Many containers and migrations |
| Moving a module out later | Very hard | Possible: change the listed reads into calls or events first | Already done |

## Decision
**Option B.** One PostgreSQL database, and every table has exactly **one owning module**.
Only the owner writes to its tables. Other modules get the data through the owner's public
service, or keep their own copy built from events.

| Module | Owns these tables |
|---|---|
| Accounts (customers + auth) | `customers`, `refresh_tokens` |
| Wallets | `wallets`, `wallet_ledger_entries` (balances are always computed from the ledger, FR-5) |
| Catalog | `billers`, `services` |
| Fees | `fee_configurations`, `biller_fee_promotions` |
| Payments | `payments`, `payment_status_history`, `payment_audit_logs` |
| Notifications | `notifications` |
| Reconciliation | `reconciliation_records`, `reconciliation_reports` |

**Example of the rule:** Reconciliation does **not** read the `payments` table. It builds its
own `reconciliation_records` from `payment.*` events (ADR 0002) and compares the biller's
settlement file with that copy.

## Known exceptions (to fix if a module is ever moved out)
- Payments reads `customers` and `services` directly to load the customer and the biller.
- Fraud reads `payments` (to count today's total and recent attempts) and updates
  `customers` (to block and unblock after the velocity rule).
- Customers creates the wallet row when a customer registers, in the same transaction.
- The audit log of admin actions (`src/audit`) writes into Payments' `payment_audit_logs`.

## Consequences
- **Good:** the hold, the payment status and the ledger can be changed in one transaction.
- **Good:** Reconciliation is already independent of the Payments tables.
- **Bad:** the exceptions above still couple modules through the database; they are written
  down so that they are a known cost, not a surprise.
