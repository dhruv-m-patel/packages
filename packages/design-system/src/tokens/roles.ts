import type {
  DimensionTokens,
  RoleTokens,
  ThemeMode,
  TokenSet,
} from '../types';
import { primitives, resolvePrimitive } from './primitives';

/**
 * Role -> primitive path, per mode. A role names a job; the path names the
 * value. Nothing here restates a colour literal, so a palette change happens
 * in exactly one place.
 */
export const roleRefs: Record<ThemeMode, Record<keyof RoleTokens, string>> = {
  light: {
    background: 'gray.50',
    foreground: 'gray.900',
    card: 'white',
    'card-foreground': 'gray.900',
    popover: 'white',
    'popover-foreground': 'gray.900',
    primary: 'violet.500',
    'primary-foreground': 'off-white',
    secondary: 'sky.500',
    'secondary-foreground': 'gray.900',
    muted: 'gray.100',
    'muted-foreground': 'gray.500',
    accent: 'violet.50',
    'accent-foreground': 'gray.900',
    destructive: 'red.500',
    'destructive-foreground': 'off-white',
    success: 'green.500',
    'success-foreground': 'off-white',
    warning: 'yellow.500',
    'warning-foreground': 'gray.900',
    border: 'gray.200',
    input: 'gray.200',
    ring: 'violet.500',
  },
  dark: {
    background: 'gray.900',
    foreground: 'gray.100',
    card: 'gray.800',
    'card-foreground': 'gray.100',
    popover: 'gray.800',
    'popover-foreground': 'gray.100',
    primary: 'violet.500',
    'primary-foreground': 'off-white',
    secondary: 'sky.500',
    'secondary-foreground': 'gray.900',
    muted: 'gray.700',
    'muted-foreground': 'gray.400',
    accent: 'surface.dark-accent',
    'accent-foreground': 'gray.100',
    destructive: 'red.500',
    'destructive-foreground': 'off-white',
    success: 'green.500',
    'success-foreground': 'off-white',
    warning: 'yellow.500',
    'warning-foreground': 'gray.900',
    border: 'surface.dark-border',
    input: 'surface.dark-border',
    ring: 'violet.500',
  },
};

/** The role order emitters follow, so output diffs stay reviewable. */
export const roleOrder = Object.keys(roleRefs.light);

export const dimensions: DimensionTokens = {
  radius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
  },
  shadow: {
    sm: '0 1px 1px 0 rgb(0 0 0 / 0.05), 0 1px 2px 0 rgb(0 0 0 / 0.02)',
  },
  font: {
    sans: "'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
  },
  duration: {
    fast: '120ms',
    normal: '200ms',
    slow: '320ms',
  },
  ease: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasized: 'cubic-bezier(0.3, 0, 0, 1)',
  },
};

/** Resolves one mode's role references into concrete OKLCH values. */
export function resolveRoles(mode: ThemeMode): RoleTokens {
  const resolved = {} as RoleTokens;
  for (const role of roleOrder) {
    resolved[role] = resolvePrimitive(roleRefs[mode][role]);
  }
  return resolved;
}

/** The default token set: the shipped palette, deduplicated and tiered. */
export function defaultTokenSet(): TokenSet {
  return {
    primitives,
    roles: { light: resolveRoles('light'), dark: resolveRoles('dark') },
    dimensions,
  };
}
