/**
 * Runs before every test file. `@testing-library/jest-dom` only registers
 * matchers, so it is safe to load in the Node environment used by the SSR
 * tests as well as the jsdom environment used by component tests.
 */
import '@testing-library/jest-dom/vitest';
