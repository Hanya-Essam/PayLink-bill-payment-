import { Client } from 'pg';
import { E2E_ADMIN_URI, E2E_DATABASE } from './e2e-env.js';
import * as mockBillers from './global-setup.js';

// Runs once before all e2e tests: a fresh, empty test database + the mock billers.
export async function setup() {
  const admin = new Client({ connectionString: E2E_ADMIN_URI });
  try {
    await admin.connect();
  } catch (error) {
    throw new Error(
      `Cannot reach Postgres for the e2e tests (${String(error)}). Start it with: docker compose up -d db`,
    );
  }
  await admin.query(`DROP DATABASE IF EXISTS ${E2E_DATABASE} WITH (FORCE)`);
  await admin.query(`CREATE DATABASE ${E2E_DATABASE}`);
  await admin.end();

  await mockBillers.setup();
}

export function teardown() {
  mockBillers.teardown();
}
