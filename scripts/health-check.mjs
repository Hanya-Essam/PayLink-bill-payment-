// Waits until PayLink answers GET /health with status "ok".
// Usage: node scripts/health-check.mjs [url] [seconds]
const url = process.argv[2] ?? process.env.HEALTH_URL ?? 'http://localhost:3000/health';
const seconds = Number(process.argv[3] ?? process.env.HEALTH_TIMEOUT_SECONDS ?? 90);

export async function waitForHealthy(target = url, timeoutSeconds = seconds) {
  const deadline = Date.now() + timeoutSeconds * 1000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(target, { signal: AbortSignal.timeout(3000) });
      const body = await response.json();
      if (response.ok && body.status === 'ok') {
        console.log(`Healthy: ${JSON.stringify(body)}`);
        return true;
      }
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  console.error(`Not healthy after ${timeoutSeconds} s: ${target}`);
  return false;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('health-check.mjs')) {
  process.exit((await waitForHealthy()) ? 0 : 1);
}
