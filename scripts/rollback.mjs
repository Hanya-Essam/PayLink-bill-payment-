// Manual rollback: go back to the app version that ran before the last deployment.
// Usage: npm run rollback
import { execSync } from 'node:child_process';
import { waitForHealthy } from './health-check.mjs';

const run = (command) => execSync(command, { stdio: 'inherit' });

try {
  execSync('docker image inspect paylink-app:previous', { stdio: 'ignore' });
} catch {
  console.error('There is no previous version (paylink-app:previous) to roll back to');
  process.exit(1);
}
run('docker image tag paylink-app:previous paylink-app:latest');
run('docker compose -p paylink up -d --no-build --force-recreate app');
process.exit((await waitForHealthy()) ? 0 : 1);
