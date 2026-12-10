import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`. Requires Vite 8, which ships this option.
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
    // Start the fake billers before the tests, stop them after
    globalSetup: ['./test/global-setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // Migrations are schema files, checked by the e2e tests instead.
      exclude: ['src/**/*.spec.ts', 'src/main.ts', 'src/database/**'],
      reporter: ['text-summary', 'json-summary', 'html'],
      // The brief asks for more than 70%: the pipeline fails below this.
      thresholds: { lines: 70, statements: 70, functions: 70, branches: 60 },
    },
  },
});
