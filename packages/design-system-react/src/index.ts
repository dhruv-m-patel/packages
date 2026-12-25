// @dhruv-m-patel/design-system-react
// React bindings for the design system: attribute-based theming, scoped overrides

// Theme
export { ThemeContext, ThemeProvider } from './components/ThemeProvider';
export type { ThemeProviderProps } from './components/ThemeProvider';
export { useTheme } from './theme/useTheme';
export { useSystemTheme } from './theme/system-theme';
export type {
  ColorPalette,
  ResolvedTheme,
  ThemeContextValue,
  ThemeMode,
} from './theme/types';

// Components
export { ThemeScope, type ThemeScopeProps } from './components/ThemeScope';

// Re-exported from the core so consumers need not install it directly (R2).
// `@dhruv-m-patel/design-system/node` is not re-exported: it imports `node:fs`.
export { defineTheme, generateTheme } from '@dhruv-m-patel/design-system';
export type {
  DefineThemeOptions,
  GenerateThemeOptions,
  RoleName,
  TokenSet,
} from '@dhruv-m-patel/design-system';
