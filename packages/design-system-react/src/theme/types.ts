import type { ColorPalette } from '@dhruv-m-patel/design-system';

/** Theme mode options. `system` follows the operating system. */
export type ThemeMode = 'light' | 'dark' | 'system';

/** The mode actually in effect once `system` has been resolved. */
export type ResolvedTheme = 'light' | 'dark';

export interface ThemeContextValue {
  /** The requested mode, including `system`. */
  theme: ThemeMode;
  /** The mode in effect. */
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

export type { ColorPalette };
