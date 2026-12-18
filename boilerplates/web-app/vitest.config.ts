import { defineConfig } from 'vitest/config';

export default defineConfig({
  // JSX is transformed by esbuild using the `jsx` setting from tsconfig.json.
  // The React plugin is deliberately not used here: it is only needed for Fast
  // Refresh, and pulling it in makes Vite's Plugin type clash with the copy of
  // Vite that Vitest bundles.
  test: {
    /**
     * Enables @testing-library/react's automatic cleanup, which only registers
     * itself when a global `afterEach` exists. Without it, renders leak between
     * tests in the same file and queries match duplicated elements.
     */
    globals: true,
    /**
     * `node` is the default on purpose. The SSR tests assert that browser
     * globals are absent — under jsdom `window` exists, so those guards would
     * silently stop testing anything.
     *
     * Component tests opt in per file with a docblock:
     *   // @vitest-environment jsdom
     */
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
