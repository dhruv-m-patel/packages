/**
 * Runs before every test file. `@testing-library/jest-dom` only registers
 * matchers, so it is safe to load in the Node environment used by the SSR
 * tests as well as the jsdom environment used by component tests.
 */
import '@testing-library/jest-dom/vitest';

/**
 * jsdom does not implement `matchMedia`, and ThemeProvider calls it to resolve
 * the 'system' theme. Stub it so component tests can render anything that sits
 * inside a ThemeProvider. Guarded so the Node-environment SSR tests, which have
 * no `window`, are unaffected.
 */
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

/**
 * Radix primitives measure their triggers with ResizeObserver, which jsdom does
 * not implement. Without this stub, anything built on Radix (Switch, Checkbox,
 * Select, Tabs) throws on mount in component tests.
 */
if (typeof window !== 'undefined' && !('ResizeObserver' in window)) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}
