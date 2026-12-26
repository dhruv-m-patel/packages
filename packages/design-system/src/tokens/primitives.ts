import type { OklchColor, PrimitiveTokens } from '../types';

/**
 * Primitive palette. Every value is declared exactly once here; the role tier
 * references these by path and never restates a literal. This removes the
 * three-way duplication of `oklch(0.592 0.19 292)` in the shipped stylesheet,
 * where it appeared as `--color-primary`, `--color-violet-500` and
 * `--color-ring` independently.
 */
export const primitives = {
  /** Pure neutrals, zero chroma. Distinct from the warm `grey` ramp. */
  white: 'oklch(1 0 0)' as OklchColor,
  'off-white': 'oklch(0.985 0 0)' as OklchColor,

  violet: {
    50: 'oklch(0.955 0.03 292)',
    100: 'oklch(0.93 0.045 292)',
    200: 'oklch(0.87 0.07 292)',
    300: 'oklch(0.8 0.1 292)',
    400: 'oklch(0.7 0.15 292)',
    500: 'oklch(0.592 0.19 292)',
    600: 'oklch(0.545 0.19 292)',
    700: 'oklch(0.46 0.18 292)',
    800: 'oklch(0.38 0.15 292)',
    900: 'oklch(0.3 0.12 292)',
  },

  sky: {
    50: 'oklch(0.94 0.04 230)',
    500: 'oklch(0.78 0.12 230)',
    700: 'oklch(0.55 0.12 230)',
  },

  /** Warm neutral ramp. Chroma is uneven across steps in the shipped palette. */
  grey: {
    50: 'oklch(0.985 0.002 247)',
    100: 'oklch(0.965 0.002 247)',
    200: 'oklch(0.905 0.005 250)',
    300: 'oklch(0.82 0.01 250)',
    400: 'oklch(0.7 0.015 250)',
    500: 'oklch(0.506 0.015 250)',
    600: 'oklch(0.42 0.015 250)',
    700: 'oklch(0.35 0.015 250)',
    800: 'oklch(0.26 0.015 250)',
    900: 'oklch(0.175 0.015 250)',
    950: 'oklch(0.1 0.01 250)',
  },

  green: { 500: 'oklch(0.7 0.18 155)' },
  red: { 500: 'oklch(0.592 0.22 25)' },
  yellow: { 500: 'oklch(0.82 0.15 85)' },

  /**
   * Values the shipped dark role set defines ad hoc, off every ramp:
   * `dark-border` sits at grey-700's lightness but a lower chroma, and
   * `dark-accent` at violet-900's lightness but a third of its chroma.
   * Step 2.8 regenerates the palette and should fold these into the ramps.
   */
  surface: {
    'dark-border': 'oklch(0.35 0.01 250)',
    'dark-accent': 'oklch(0.3 0.04 292)',
  },
} as const satisfies PrimitiveTokens;

/** Every primitive flattened to `path -> value`, e.g. `grey.500`. */
export function flattenPrimitives(): Record<string, OklchColor> {
  const flat: Record<string, OklchColor> = {};
  for (const [group, value] of Object.entries(primitives)) {
    if (typeof value === 'string') {
      flat[group] = value;
      continue;
    }
    for (const [step, color] of Object.entries(value)) {
      flat[`${group}.${step}`] = color as OklchColor;
    }
  }
  return flat;
}

/** Resolves a primitive path to its value, or throws naming the bad path. */
export function resolvePrimitive(path: string): OklchColor {
  const value = flattenPrimitives()[path];
  if (!value) {
    throw new ReferenceError(`no such primitive: ${path}`);
  }
  return value;
}
