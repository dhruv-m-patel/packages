import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // `as any` matches react-components/vitest.config.ts: vitest 3 nests its own
  // copy of vite, so the plugin's Plugin type is structurally incompatible with
  // the one vitest/config expects even on identical versions.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  plugins: [react() as any],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    globals: false,
    exclude: ['dist/**', 'storybook-static/**', 'node_modules/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/index.ts',
        'src/setupTests.ts',
        'src/**/*.stories.tsx',
        'src/**/*.test.{ts,tsx}',
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 70,
        lines: 80,
      },
      reporter: ['text', 'text-summary', 'lcov'],
    },
  },
});
