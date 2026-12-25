'use client';

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { defineTheme, roleOrder } from '@dhruv-m-patel/design-system';
import { useSystemTheme } from './system-theme';
import type { ColorPalette, ThemeContextValue, ThemeMode } from './types';

const STORAGE_KEY = 'ui-theme';

export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined
);
ThemeContext.displayName = 'ThemeContext';

export interface ThemeProviderProps {
  children: ReactNode;
  /** Initial theme mode. Defaults to 'system'. */
  defaultTheme?: ThemeMode;
  /**
   * Role overrides, validated and contrast-gated by `defineTheme`.
   *
   * @deprecated Kept as an alias so `react-components` consumers need no major
   * bump. Prefer calling `defineTheme` once at build time and emitting the
   * result, or `ThemeScope` for a subtree — both avoid re-running the contrast
   * gates on every render and keep the values in the stylesheet where the first
   * paint can use them.
   */
  overrides?: Partial<ColorPalette>;
  /** localStorage key for persisting the preference. Defaults to 'ui-theme'. */
  storageKey?: string;
}

function readStored(storageKey: string, fallback: ThemeMode): ThemeMode {
  if (typeof window === 'undefined') return fallback;
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // localStorage may be unavailable (private mode, blocked cookies)
  }
  return fallback;
}

/**
 * Provides theme state and writes the mode to the document element.
 *
 * Renders **no DOM node of its own** (SC5). The previous implementation wrapped
 * children in a `<div>` carrying override custom properties inline, which meant
 * anything rendered through a portal — every Radix overlay, so every Dialog,
 * Popover, Tooltip and Toast — mounted outside that div and silently fell back
 * to the unoverridden palette. Overrides now go on `documentElement`, which
 * portalled content inherits from.
 *
 * Mode is an attribute, not a class: the stylesheet resolves light
 * unconditionally, dark under `prefers-color-scheme`, and either under
 * `[data-theme]`, so the first paint is correct with no blocking script. In
 * `system` mode the attribute is removed rather than set, handing the decision
 * back to the media query.
 */
export function ThemeProvider({
  children,
  defaultTheme = 'system',
  overrides,
  storageKey = STORAGE_KEY,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>(() =>
    readStored(storageKey, defaultTheme)
  );
  const systemTheme = useSystemTheme();
  const resolvedTheme = theme === 'system' ? systemTheme : theme;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', theme);
    }
  }, [theme]);

  const overrideValues = useMemo(() => {
    if (!overrides || Object.keys(overrides).length === 0) return undefined;
    // Only the mode actually on screen is overridden. Writing one flat palette
    // into both modes cannot satisfy the gates: a `ring` bright enough to clear
    // 3:1 against dark `muted` (oklch(0.35 0.015 250)) is too bright to clear it
    // against white, so no single value passes both — measured, not assumed.
    // `defineTheme` validates each value and re-runs both contrast gates, so an
    // override that drops a pair below its floor throws here rather than
    // shipping.
    return defineTheme({ tokens: { roles: { [resolvedTheme]: overrides } } });
  }, [overrides, resolvedTheme]);

  useEffect(() => {
    const root = document.documentElement;
    if (!overrideValues) return undefined;
    const applied = roleOrder.filter((role) => role in (overrides ?? {}));
    for (const role of applied) {
      root.style.setProperty(
        `--${role}`,
        overrideValues.roles[resolvedTheme][role]
      );
    }
    return () => {
      for (const role of applied) {
        root.style.removeProperty(`--${role}`);
      }
    };
  }, [overrideValues, overrides, resolvedTheme]);

  const setTheme = useCallback(
    (newTheme: ThemeMode) => {
      setThemeState(newTheme);
      try {
        localStorage.setItem(storageKey, newTheme);
      } catch {
        // localStorage may be unavailable
      }
    },
    [storageKey]
  );

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
  }, [resolvedTheme, setTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
ThemeProvider.displayName = 'ThemeProvider';
