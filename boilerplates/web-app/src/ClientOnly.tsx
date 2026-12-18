import { useEffect, useState, type ReactNode } from 'react';

/**
 * Renders children only after hydration.
 *
 * Two hooks in @dhruv-m-patel/react-hooks touch browser globals during render
 * rather than inside an effect, so calling them on the server throws:
 *
 *   - `useOnline`        -> `useState(navigator.onLine)`
 *   - `useEventListener` -> `element: HTMLElement | Window = window` default arg
 *
 * Anything using those must sit behind this gate. The rest of the hooks in that
 * package only reach for the DOM inside `useEffect` and are safe to render on
 * the server.
 */
export default function ClientOnly({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return <>{mounted ? children : fallback}</>;
}
