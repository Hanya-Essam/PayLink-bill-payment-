# Pipeline and local deployment

## What the pipeline does (`.github/workflows/ci.yml`)

```
every push / pull request ── job "build" (GitHub cloud runner)
   1. npm ci
   2. build                (nest build)
   3. lint                 (oxlint, type-aware)
   4. all tests + coverage (vitest; fails if lines < 70%)
   5. coverage report      → table in the job summary + "coverage-report" artifact (HTML)
   6. build Docker images  (docker compose build → paylink-app, paylink-mock-billers)

push to main only ─────────── job "deploy" (team laptop, self-hosted runner)
   7. node scripts/deploy.mjs
        a. write .env from the repository secrets
        b. tag the running app image as paylink-app:previous
        c. docker compose -p paylink up -d --build   (app, PostgreSQL, mock billers, RabbitMQ)
        d. health check: GET http://localhost:3000/health must answer {"status":"ok"} within 90 s
        e. if the health check fails → automatic rollback to paylink-app:previous, job fails
```

## Health check
`GET /health` (public) runs `SELECT 1` on PostgreSQL.

| Answer | Meaning |
|---|---|
| `200 {"status":"ok","database":"up","uptimeSeconds":42}` | The app and the database work |
| `503 {"status":"error","database":"down"}` | The app runs but cannot reach the database |
| no answer | The app did not start |

Docker compose also uses it as the app container's `healthcheck`. Run it by hand with
`npm run health`.

## Rollback
**Automatic:** if the health check fails after a deployment, `deploy.mjs` puts the previous
image back (`paylink-app:previous` → `paylink-app:latest`), restarts the app container, and
checks health again. The pipeline job is marked as failed so the team sees it.

**Manual** (for example, the new version is healthy but has a bug):
```
npm run rollback
```
This does the same two steps: retag `paylink-app:previous` as `latest`, then
`docker compose -p paylink up -d --no-build --force-recreate app`, then the health check.

The database is not rolled back: no deployment so far changes existing tables in a way the
previous version cannot read.

## Setting up the team laptop (once)
1. Install Docker Desktop and Node.js 26, and keep Docker Desktop running.
2. GitHub → repository **Settings → Actions → Runners → New self-hosted runner**. Choose the
   laptop's operating system and run the commands GitHub shows. When it asks for labels,
   add **`paylink-laptop`**.
3. Start the runner (`./run.cmd` on Windows, `./run.sh` on macOS/Linux) and keep it running
   during the demo.
4. GitHub → **Settings → Secrets and variables → Actions → New repository secret**, add:
   `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `JWT_SECRET`,
   `BILLER_CALLBACK_SECRET`, `ELECTROCO_SIGNING_SECRET`.

After a push to `main`, the app is at http://localhost:3000 (Swagger at `/api/docs`), and
RabbitMQ's dashboard at http://localhost:15672.

## Known limits
- The deploy runs with `NODE_ENV=development`, because the database tables are created by
  TypeORM `synchronize` in development mode and there are no migrations yet. In production
  mode the tables would not be created.
- Only the app image is rolled back; PostgreSQL, RabbitMQ and the mock billers keep running.
