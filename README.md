# PayLink

PayLink is a bill-payment and wallet backend for Egypt. Customers top up an EGP wallet
and pay electricity (ElectroCo), water (AquaCo) and mobile top-ups (TopUpNet).
Built with NestJS, PostgreSQL and RabbitMQ.

## Run it (2 commands)

You need **Docker Desktop** (running) and **git**.

```bash
cp .env.example .env              # Windows PowerShell: Copy-Item .env.example .env
docker compose up -d --build
```

The first start takes 1–3 minutes. Then open **http://localhost:3000/api/docs**.

To stop: `docker compose down` (add `-v` to also delete the database).

### What starts

| Container | Address | What it is |
|---|---|---|
| app | http://localhost:3000 | The PayLink API. Swagger at `/api/docs`, health at `/health` |
| db | localhost:5433 | PostgreSQL. The tables are created by the migrations on start |
| mock-billers | localhost:4001 / 4002 / 4003 | Fake ElectroCo (JSON, v2 signed), AquaCo (XML), TopUpNet (callbacks) |
| rabbitmq | http://localhost:15672 | Message broker for Notifications and Reconciliation (user/pass `paylink`) |

## Try it in Swagger

1. `POST /auth/register` with a name, email, password and phone number.
2. `POST /auth/login` with the same email and password, and copy `accessToken`.
3. Press **Authorize** (top right) and paste the token.
4. `POST /wallets/me/top-ups` with `{ "amount": "500" }` and any `idempotency-key` header.
5. `GET /billers` to see the services, then `POST /payments` with
   `{ "serviceId": 1, "accountNumber": "MTR-1234", "amount": "100" }`.

Mock biller test accounts: an ElectroCo meter ending in `9999` is refused (the money comes back),
one ending in `0000` is too slow (the payment becomes Unknown and is re-queried).
AquaCo's water bill is 120.50 EGP; paying more is refused with a clear reason.

Admin and support endpoints need that role. To make a user an admin:

```bash
docker compose exec db psql -U paylink -d paylink -c "UPDATE customers SET role='admin' WHERE email='you@example.com';"
```

(roles: `user`, `agent`, `support_employee`, `admin`). Log in again to get a token with the new role.

## Tests

```bash
npm ci
npm test                     # 322 unit tests
npm run test:cov             # the same, with coverage (the pipeline fails below 70%)
docker compose up -d db      # the integration tests need the database
npm run test:e2e             # 12 integration tests: real app + real database + mock billers
```

The tests start their own mock billers. If the Docker `mock-billers` container is running,
stop it first (`docker compose stop mock-billers`).

## Configuration

All settings are in `.env` (see `.env.example`). Business rules are configuration, not code:
the fraud limits (`FRAUD_*`) and the fees (`PUT /fees/services/{id}/configuration`, admin).

## Database changes

The schema comes only from migrations in `src/database/migrations`:

```bash
npm run migration:generate -- src/database/migrations/AddSomething   # after changing an entity
npm run migration:run
npm run migration:revert
```

Add each new migration class to `src/database/migrations/index.ts`.

## Pipeline

Every push runs build, lint, unit tests with coverage, integration tests and the Docker build
(`.github/workflows/ci.yml`). A push to `main` also deploys to the team laptop with a health check
and an automatic rollback. See [docs/deployment.md](docs/deployment.md).

## Project layout

```
src/
  auth, customers        sign-up, login, roles
  wallets                wallet, ledger, top-ups
  catalog                billers and services
  fees                   fee strategies and promotions
  payments               payment life cycle (State), retries (Command)
  biller-integration     one adapter per biller (Adapter, Factory)
  fraud                  fraud rules (Chain of Responsibility)
  notifications          SMS, e-mail, push (Observer)
  reconciliation         settlement file vs PayLink payments
  events                 RabbitMQ event bus
  audit, health, database
mock-billers/            the three fake billers
docs/                    patterns, ADRs, quality analysis, deployment, prompt log
```

## Documentation

- [Design patterns](docs/patterns/README.md)
- [Architecture decisions (ADRs)](docs/adr/README.md)
- [Quality analysis](docs/quality-analysis.md)
- [ElectroCo v2 change request](docs/change-request-electroco-v2.md)
- [Deployment](docs/deployment.md) and [deployment comparison](docs/deployment-comparison.md)
- [Prompt log](docs/prompt-log.md)
