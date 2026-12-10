import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    setupFiles: ['./test/e2e-env.ts'],
    globalSetup: ['./test/e2e-global-setup.ts'],
    fileParallelism: false, // the files share one database
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
