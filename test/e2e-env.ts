import { existsSync } from 'node:fs';

// Settings for the integration (e2e) tests.
// They use their own database, paylink_e2e, which is emptied on every run,
// so your normal data is never touched.

if (existsSync('.env')) process.loadEnvFile('.env');

const user = process.env.POSTGRES_USER ?? 'paylink';
const password = process.env.POSTGRES_PASSWORD ?? 'paylink';
const host = process.env.E2E_DB_HOST ?? 'localhost:5433'; // the db container from docker compose

export const E2E_DATABASE = 'paylink_e2e';
export const E2E_ADMIN_URI = `postgres://${user}:${password}@${host}/postgres`;
export const E2E_DB_URI = `postgres://${user}:${password}@${host}/${E2E_DATABASE}`;

process.env.NODE_ENV = 'development';
process.env.POSTGRESS_URI = E2E_DB_URI;
process.env.JWT_SECRET ||= 'e2e-jwt-secret';
process.env.EXPIRES_IN ||= '15m';
process.env.REFRESH_TOKEN_EXPIRATION ||= '7d';
process.env.BILLER_CALLBACK_SECRET ||= 'e2e-callback-secret';
process.env.ELECTROCO_URL = 'http://localhost:4001';
process.env.AQUACO_URL = 'http://localhost:4002';
process.env.TOPUPNET_URL = 'http://localhost:4003';
// No real e-mails and no RabbitMQ during tests: the in-memory event bus is used.
process.env.SMTP_HOST = '';
process.env.EVENT_BUS_URL = '';
