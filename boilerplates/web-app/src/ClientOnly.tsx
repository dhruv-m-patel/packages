import { useEffect, useState, type ReactNode } from 'react';

/**
 * Renders children only after hydration.
 *
 * Two hooks in @dhruv-m-patel/react-hooks touch browser globals during render
 * rather than inside an effect. On Node 22 they fail differently:
 *
 *   - `useEventListener` takes `element: HTMLElement | Window = window` as a
 *     default argument. `window` is undefined in Node, so server rendering
 *     throws `window is not defined`.
 *   - `useOnline` calls `useState(navigator.onLine)`. Node 22 does define a
 *     global `navigator`, so this does NOT throw -- `onLine` is simply
 *     `undefined`, the server renders the offline branch, and the client then
 *     renders the online branch. That is a hydration mismatch, not a crash.
 *
 * Both belong behind this gate. Every other hook in the package reaches for the
 * DOM only inside `useEffect` and server-renders fine.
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
