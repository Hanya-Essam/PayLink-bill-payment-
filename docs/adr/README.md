# Architecture decision records

| ADR | Decision | Status |
|-----|----------|--------|
| [0001](0001-architecture-style.md) | Modular monolith, with Notifications and Reconciliation moved to events | Accepted |
| [0002](0002-module-communication.md) | Direct calls for answers we need now, RabbitMQ events for reactions | Accepted |
| [0003](0003-data-ownership.md) | One PostgreSQL database, each table owned by one module | Accepted |

See also the [quality analysis](../quality-analysis.md).
