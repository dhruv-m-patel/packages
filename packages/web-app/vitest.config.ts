import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // types.ts holds no runtime declarations, so v8 reports it as 0%
      // covered and drags the figure down for nothing.
      exclude: ['src/index.ts', 'src/types.ts'],
      // A floor, not a target. Raising it is fine; lowering it is a regression.
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
      reporter: ['text', 'text-summary', 'lcov'],
    },
  },
});
