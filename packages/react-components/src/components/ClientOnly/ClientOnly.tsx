'use client';

import * as React from 'react';

/**
 * ClientOnly component props
 */
export interface ClientOnlyProps {
  /** Rendered after the component has mounted in the browser. */
  children: React.ReactNode;
  /**
   * Rendered on the server and during the first client render, before
   * hydration completes. Defaults to `null`.
   */
  fallback?: React.ReactNode;
}

/**
 * Defers rendering of its children until after hydration.
 *
 * Use it to wrap anything that reads a browser global while rendering, rather
 * than inside an effect. Two common failure modes it prevents:
 *
 * - a hook that touches `window` during render throws outright on the server,
 *   because `window` is undefined in Node;
 * - a hook that reads `navigator` returns a different value on the server than
 *   in the browser, producing a hydration mismatch rather than a crash.
 *
 * Children render in both cases once mounted, so behaviour in the browser is
 * unchanged — only the server pass and the first client render are skipped.
 *
 * @example
 * ```tsx
 * <ClientOnly fallback={<Skeleton className="h-6 w-16" />}>
 *   <ConnectivityBadge />
 * </ClientOnly>
 * ```
 */
function ClientOnly({ children, fallback = null }: ClientOnlyProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return <>{mounted ? children : fallback}</>;
}

ClientOnly.displayName = 'ClientOnly';

export { ClientOnly };
