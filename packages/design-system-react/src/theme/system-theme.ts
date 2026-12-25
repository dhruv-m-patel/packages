import { useSyncExternalStore } from 'react';
import type { ResolvedTheme } from './types';

const QUERY = '(prefers-color-scheme: dark)';

function subscribe(onChange: () => void): () => void {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
}

function getSnapshot(): ResolvedTheme {
  return window.matchMedia(QUERY).matches ? 'dark' : 'light';
}

/**
 * The server never knows the operating system's preference, so it reports
 * `light` — which is exactly what the stylesheet's unconditional `:root` block
 * renders. The dark branch is a `prefers-color-scheme` media query in CSS, so
 * the browser paints the right mode before this value is ever read.
 */
function getServerSnapshot(): ResolvedTheme {
  return 'light';
}

/**
 * Reads the operating system's colour preference without an effect (SC14).
 * `useEffect` would resolve it one paint late, which is the flash this avoids.
 */
export function useSystemTheme(): ResolvedTheme {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
