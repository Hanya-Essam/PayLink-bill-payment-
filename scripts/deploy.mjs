// Local deployment with health check and automatic rollback.
// Used by the "deploy" job of the pipeline on the team laptop (self-hosted runner),
// and can be run by hand: npm run deploy:local
import { execSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { waitForHealthy } from './health-check.mjs';

const PROJECT = 'paylink';
const APP_IMAGE = 'paylink-app';
const ENV_KEYS = [
  'POSTGRES_USER',
  'POSTGRES_PASSWORD',
  'POSTGRES_DB',
  'NODE_ENV',
  'PORT',
  'JWT_SECRET',
  'EXPIRES_IN',
  'REFRESH_TOKEN_EXPIRATION',
  'BILLER_CALLBACK_SECRET',
  'ELECTROCO_SIGNING_SECRET',
];

const run = (command) => execSync(command, { stdio: 'inherit' });
const imageExists = (tag) => {
  try {
    execSync(`docker image inspect ${APP_IMAGE}:${tag}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};

// 1. Settings: the pipeline passes them as secrets; on a laptop the existing .env is used.
if (!existsSync('.env')) {
  const lines = ENV_KEYS.filter((key) => process.env[key]).map((key) => `${key}=${process.env[key]}`);
  writeFileSync('.env', `${lines.join('\n')}\n`);
  console.log(`Wrote .env with ${lines.length} settings from the pipeline secrets`);
}

// 2. Keep the version that is running now, so we can go back to it.
const canRollBack = imageExists('latest');
if (canRollBack) {
  run(`docker image tag ${APP_IMAGE}:latest ${APP_IMAGE}:previous`);
  console.log(`Saved the running version as ${APP_IMAGE}:previous`);
}

// 3. Build and start the full stack: app, database, mock billers, RabbitMQ.
run(`docker compose -p ${PROJECT} up -d --build`);

// 4. Health check.
if (await waitForHealthy()) {
  console.log('Deployment succeeded');
  process.exit(0);
}

// 5. Rollback: put the previous app image back and start it again.
console.error('Health check failed: rolling back');
if (!canRollBack) {
  console.error('No previous version to roll back to (first deployment)');
  process.exit(1);
}
run(`docker image tag ${APP_IMAGE}:previous ${APP_IMAGE}:latest`);
run(`docker compose -p ${PROJECT} up -d --no-build --force-recreate app`);
console.error((await waitForHealthy()) ? 'Rolled back to the previous version' : 'Rollback is not healthy either');
process.exit(1);
