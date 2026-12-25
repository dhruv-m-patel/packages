import { afterEach, vi } from 'vitest';

const isBrowserEnv = typeof window !== 'undefined';

if (isBrowserEnv) {
  await import('@testing-library/jest-dom/vitest');
  const { cleanup } = await import('@testing-library/react');

  // jsdom implements neither of these. matchMedia is a plain function, not a
  // vi.fn: a mock here is reset by restoreAllMocks, which would leave
  // window.matchMedia undefined and break every later test.
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string): MediaQueryList =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  });

  const localStorageMock = (() => {
    let store: Record<string, string> = {};
    return {
      getItem: vi.fn((key: string) => store[key] ?? null),
      setItem: vi.fn((key: string, value: string) => {
        store[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete store[key];
      }),
      clear: vi.fn(() => {
        store = {};
      }),
      get length() {
        return Object.keys(store).length;
      },
      key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
    };
  })();

  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
  });

  afterEach(() => {
    cleanup();
    localStorageMock.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('style');
    // restoreAllMocks, not clearAllMocks: a spy installed with a throwing
    // implementation survives clearAllMocks and leaks into the next test.
    vi.restoreAllMocks();
    localStorageMock.clear();
  });
} else {
  afterEach(() => {
    vi.clearAllMocks();
  });
}
