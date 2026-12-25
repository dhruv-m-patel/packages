import type { RoleTokens, ThemeMode, TokenSet } from '../types';
import { generateTheme } from '../generate/theme';
import { dimensions } from './dimensions';
import { primitives, resolvePrimitive } from './primitives';

export { dimensions } from './dimensions';

/**
 * Role -> primitive path, per mode. A role names a job; the path names the
 * value. Nothing here restates a colour literal, so a palette change happens
 * in exactly one place.
 */
export const roleRefs: Record<ThemeMode, Record<keyof RoleTokens, string>> = {
  light: {
    background: 'grey.50',
    foreground: 'grey.900',
    card: 'white',
    'card-foreground': 'grey.900',
    popover: 'white',
    'popover-foreground': 'grey.900',
    primary: 'violet.500',
    'primary-foreground': 'off-white',
    secondary: 'sky.500',
    'secondary-foreground': 'grey.900',
    muted: 'grey.100',
    'muted-foreground': 'grey.500',
    accent: 'violet.50',
    'accent-foreground': 'grey.900',
    destructive: 'red.500',
    'destructive-foreground': 'off-white',
    success: 'green.500',
    'success-foreground': 'off-white',
    warning: 'yellow.500',
    'warning-foreground': 'grey.900',
    border: 'grey.200',
    input: 'grey.200',
    ring: 'violet.500',
  },
  dark: {
    background: 'grey.900',
    foreground: 'grey.100',
    card: 'grey.800',
    'card-foreground': 'grey.100',
    popover: 'grey.800',
    'popover-foreground': 'grey.100',
    primary: 'violet.500',
    'primary-foreground': 'off-white',
    secondary: 'sky.500',
    'secondary-foreground': 'grey.900',
    muted: 'grey.700',
    'muted-foreground': 'grey.400',
    accent: 'surface.dark-accent',
    'accent-foreground': 'grey.100',
    destructive: 'red.500',
    'destructive-foreground': 'off-white',
    success: 'green.500',
    'success-foreground': 'off-white',
    warning: 'yellow.500',
    'warning-foreground': 'grey.900',
    border: 'surface.dark-border',
    input: 'surface.dark-border',
    ring: 'violet.500',
  },
};

/** The role order emitters follow, so output diffs stay reviewable. */
export const roleOrder = Object.keys(roleRefs.light);

/** Resolves one mode's role references into concrete OKLCH values. */
export function resolveRoles(mode: ThemeMode): RoleTokens {
  const resolved = {} as RoleTokens;
  for (const role of roleOrder) {
    resolved[role] = resolvePrimitive(roleRefs[mode][role]);
  }
  return resolved;
}

/** The brand colour the default palette is generated from. */
export const DEFAULT_BRAND = 'oklch(0.592 0.19 292)' as const;

/**
 * The hand-authored palette as it shipped in `react-components`, kept as the
 * baseline the regenerated default is diffed against. It contains a measured
 * WCAG failure (`success-foreground` on `success` at 2.37:1) and six values
 * outside the sRGB gamut, so it is a record, not a recommendation.
 */
export function legacyTokenSet(): TokenSet {
  return {
    primitives,
    roles: { light: resolveRoles('light'), dark: resolveRoles('dark') },
    dimensions,
  };
}

/**
 * The default token set, generated through the contrast gates (step 2.8).
 *
 * Every foreground/background pair clears 4.5:1 and every focus ring clears
 * 3:1 by construction — the gate throws otherwise, so a failing default cannot
 * be built. `legacyTokenSet()` holds what this replaced.
 */
export function defaultTokenSet(): TokenSet {
  return generateTheme({ brand: DEFAULT_BRAND });
}
