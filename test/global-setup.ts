import { spawn, type ChildProcess } from 'node:child_process';

let mock: ChildProcess | undefined;

// Is the fake ElectroCo already answering?
async function mockIsRunning(): Promise<boolean> {
  try {
    const response = await fetch('http://localhost:4001/v1/bills/1');
    return response.ok;
  } catch {
    return false;
  }
}

// Runs ONCE before all tests
export async function setup() {
  if (await mockIsRunning()) return; // you started it yourself: use that one

  mock = spawn('node', ['mock-billers/server.js'], { stdio: 'ignore' });

  // Wait until it answers (max 5 seconds)
  for (let i = 0; i < 50; i++) {
    if (await mockIsRunning()) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('The mock billers did not start');
}

// Runs ONCE after all tests
export function teardown() {
  mock?.kill(); // stop it only if WE started it
}
