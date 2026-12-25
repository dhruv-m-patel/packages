import type { OklchColor, RoleTokens, ThemeMode, TokenSet } from '../types';
import { dimensions as defaultDimensions } from '../tokens/roles';
import {
  NON_TEXT_CONTRAST_MIN,
  TEXT_CONTRAST_MIN,
  contrastRatio,
  describeFailures,
  type ContrastFailure,
} from './contrast';
import { generateGrayScale, generateScale, toSrgbGamut } from './scale';

/** Hue of each fixed semantic ramp, kept at the shipped values. */
const SEMANTIC_BRANDS = {
  secondary: 'oklch(0.78 0.12 230)',
  destructive: 'oklch(0.592 0.22 25)',
  success: 'oklch(0.7 0.18 155)',
  warning: 'oklch(0.82 0.15 85)',
} as const satisfies Record<string, OklchColor>;

export interface GenerateThemeOptions {
  /** The one colour the palette is built from. Sets hue and peak chroma. */
  brand: OklchColor;
  /** Hue of the neutral ramp, in degrees. Defaults to the shipped 250. */
  gray?: number;
  /** Base corner radius, e.g. `'0.5rem'`. Defaults to the shipped scale. */
  radius?: string;
}

/** Surface roles paired with the role that renders text on them. */
export const CONTRAST_PAIRS: ReadonlyArray<
  readonly [surface: string, text: string]
> = [
  ['background', 'foreground'],
  ['card', 'card-foreground'],
  ['popover', 'popover-foreground'],
  ['primary', 'primary-foreground'],
  ['secondary', 'secondary-foreground'],
  ['muted', 'muted-foreground'],
  ['accent', 'accent-foreground'],
  ['destructive', 'destructive-foreground'],
  ['success', 'success-foreground'],
  ['warning', 'warning-foreground'],
];

/**
 * Non-text pairs: a boundary or focus indicator against every surface it is
 * drawn on. WCAG 2.2 SC 1.4.11 asks for 3:1 on these, not 4.5:1 — they carry
 * meaning but no text.
 */
export const NON_TEXT_PAIRS: ReadonlyArray<
  readonly [surface: string, mark: string]
> = [
  ['background', 'ring'],
  ['card', 'ring'],
  ['popover', 'ring'],
  ['muted', 'ring'],
];

/**
 * Boundary pairs held outside the gate pending a design decision.
 *
 * The shipped `--border` measures 1.33:1 on white, and the lightest neutral
 * step that clears 3:1 is `gray.500` at 5.27:1 — subtle hairlines would become
 * mid-grey outlines. SC 1.4.11 covers the visual information needed to identify
 * a component or its state, so a focus ring is in scope and a decorative
 * divider is arguably not; an input's own boundary sits between the two.
 * Gating these is a one-line move of this array into `NON_TEXT_PAIRS`.
 */
export const UNGATED_BOUNDARY_PAIRS: ReadonlyArray<
  readonly [surface: string, mark: string]
> = [
  ['background', 'border'],
  ['card', 'border'],
  ['popover', 'border'],
  ['muted', 'border'],
  ['background', 'input'],
  ['card', 'input'],
];

/** Collects every boundary or focus pair below the non-text threshold. */
export function findNonTextFailures(roles: RoleTokens): ContrastFailure[] {
  const failures: ContrastFailure[] = [];
  for (const [surface, mark] of NON_TEXT_PAIRS) {
    const ratio = contrastRatio(roles[mark], roles[surface]);
    if (ratio < NON_TEXT_CONTRAST_MIN) {
      failures.push({
        foreground: mark,
        background: surface,
        foregroundValue: roles[mark],
        backgroundValue: roles[surface],
        ratio,
        required: NON_TEXT_CONTRAST_MIN,
      });
    }
  }
  return failures;
}

/**
 * Picks whichever candidate reads best on `surface`.
 *
 * This is the mechanism that makes the shipped failure unreachable: the
 * foreground for every filled surface is measured rather than chosen by eye.
 * The shipped palette pinned `--success-foreground` to near-white by hand and
 * landed at 2.37:1.
 */
export function pickForeground(
  surface: OklchColor,
  candidates: readonly OklchColor[]
): OklchColor {
  let best = candidates[0];
  let bestRatio = contrastRatio(best, surface);
  for (const candidate of candidates.slice(1)) {
    const ratio = contrastRatio(candidate, surface);
    if (ratio > bestRatio) {
      best = candidate;
      bestRatio = ratio;
    }
  }
  return best;
}

/**
 * Picks the least-contrasting ramp step that still clears the text threshold.
 *
 * Muted text is meant to read as secondary. Taking the maximum-contrast
 * candidate would make it indistinguishable from body text, so the lowest
 * passing step keeps the visual intent and the accessibility floor together.
 */
export function pickMutedForeground(
  surface: OklchColor,
  ramp: readonly OklchColor[]
): OklchColor {
  const passing = ramp
    .map((color) => ({ color, ratio: contrastRatio(color, surface) }))
    .filter((entry) => entry.ratio >= TEXT_CONTRAST_MIN)
    .sort((a, b) => a.ratio - b.ratio);
  if (passing.length === 0) {
    throw new RangeError(
      `no ramp step clears ${TEXT_CONTRAST_MIN}:1 on ${surface}`
    );
  }
  return passing[0].color;
}

/** Collects every pair in a role set that fails the text threshold. */
export function findContrastFailures(roles: RoleTokens): ContrastFailure[] {
  const failures: ContrastFailure[] = [];
  for (const [surface, text] of CONTRAST_PAIRS) {
    const ratio = contrastRatio(roles[text], roles[surface]);
    if (ratio < TEXT_CONTRAST_MIN) {
      failures.push({
        foreground: text,
        background: surface,
        foregroundValue: roles[text],
        backgroundValue: roles[surface],
        ratio,
        required: TEXT_CONTRAST_MIN,
      });
    }
  }
  return failures;
}

function buildRoles(
  mode: ThemeMode,
  brand: Partial<Record<number, OklchColor>>,
  gray: Partial<Record<number, OklchColor>>,
  semantic: Record<
    keyof typeof SEMANTIC_BRANDS,
    Partial<Record<number, OklchColor>>
  >
): RoleTokens {
  const white = toSrgbGamut('oklch(1 0 0)');
  const offWhite = toSrgbGamut('oklch(0.985 0 0)');
  const light = mode === 'light';

  const onCandidates: OklchColor[] = [
    offWhite,
    gray[50]!,
    gray[900]!,
    gray[950]!,
  ];
  const mutedRamp: OklchColor[] = light
    ? [gray[400]!, gray[500]!, gray[600]!, gray[700]!, gray[800]!, gray[900]!]
    : [gray[500]!, gray[400]!, gray[300]!, gray[200]!, gray[100]!, gray[50]!];

  const background = light ? gray[50]! : gray[900]!;
  const surface = light ? white : gray[800]!;
  const bodyText = light ? gray[900]! : gray[100]!;
  const primary = light ? brand[500]! : brand[400]!;
  const secondary = semantic.secondary[500]!;
  const muted = light ? gray[100]! : gray[700]!;
  const accent = light ? brand[50]! : brand[900]!;
  const destructive = light
    ? semantic.destructive[500]!
    : semantic.destructive[400]!;
  const success = light ? semantic.success[500]! : semantic.success[400]!;
  const warning = semantic.warning[500]!;

  return {
    background,
    foreground: bodyText,
    card: surface,
    'card-foreground': bodyText,
    popover: surface,
    'popover-foreground': bodyText,
    primary,
    'primary-foreground': pickForeground(primary, onCandidates),
    secondary,
    'secondary-foreground': pickForeground(secondary, onCandidates),
    muted,
    'muted-foreground': pickMutedForeground(muted, mutedRamp),
    accent,
    'accent-foreground': pickForeground(accent, onCandidates),
    destructive,
    'destructive-foreground': pickForeground(destructive, onCandidates),
    success,
    'success-foreground': pickForeground(success, onCandidates),
    warning,
    'warning-foreground': pickForeground(warning, onCandidates),
    border: light ? gray[200]! : gray[700]!,
    input: light ? gray[200]! : gray[700]!,
    ring: light ? brand[500]! : brand[400]!,
  };
}

/**
 * Builds a complete `TokenSet` from one brand colour.
 *
 * Throws if any foreground/background pair measures below 4.5:1, naming every
 * offending pair (SC2). A palette that cannot pass is a build failure, not a
 * review finding.
 */
export function generateTheme(options: GenerateThemeOptions): TokenSet {
  const brand = generateScale(options.brand);
  const gray = generateGrayScale(options.gray);
  const semantic = {
    secondary: generateScale(SEMANTIC_BRANDS.secondary),
    destructive: generateScale(SEMANTIC_BRANDS.destructive),
    success: generateScale(SEMANTIC_BRANDS.success),
    warning: generateScale(SEMANTIC_BRANDS.warning),
  };

  const roles: Record<ThemeMode, RoleTokens> = {
    light: buildRoles('light', brand, gray, semantic),
    dark: buildRoles('dark', brand, gray, semantic),
  };

  const failures = (['light', 'dark'] as ThemeMode[]).flatMap((mode) =>
    [
      ...findContrastFailures(roles[mode]),
      ...findNonTextFailures(roles[mode]),
    ].map((failure) => ({
      ...failure,
      background: `${mode}.${failure.background}`,
      foreground: `${mode}.${failure.foreground}`,
    }))
  );
  if (failures.length > 0) {
    throw new RangeError(
      `generated theme fails WCAG contrast: ${describeFailures(failures)}`
    );
  }

  return {
    primitives: {
      white: toSrgbGamut('oklch(1 0 0)'),
      'off-white': toSrgbGamut('oklch(0.985 0 0)'),
      brand,
      gray,
      secondary: semantic.secondary,
      destructive: semantic.destructive,
      success: semantic.success,
      warning: semantic.warning,
    },
    roles,
    dimensions: options.radius
      ? {
          ...defaultDimensions,
          radius: { ...defaultDimensions.radius, lg: options.radius },
        }
      : defaultDimensions,
  };
}
