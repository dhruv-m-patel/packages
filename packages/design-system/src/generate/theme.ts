import type { OklchColor, RoleTokens, ThemeMode, TokenSet } from '../types';
import { dimensions as defaultDimensions } from '../tokens/dimensions';
import {
  NON_TEXT_CONTRAST_MIN,
  TEXT_CONTRAST_MIN,
  contrastRatio,
  describeFailures,
  type ContrastFailure,
} from './contrast';
import {
  generateGreyScale,
  generateScale,
  nearestSteps,
  toSrgbGamut,
} from './scale';

/**
 * Hue of each fixed semantic ramp, kept at the shipped values.
 *
 * `secondary` is deliberately absent. A status colour has to read as that
 * status whatever the brand is — an error is red — but `secondary` is the
 * alternate brand surface, so it is derived from the brand ramp like `accent`.
 * Holding it at a fixed hue made every palette carry an off-brand blue that was
 * identical in light and dark, so the theme toggle appeared to do nothing to it.
 */
const SEMANTIC_BRANDS = {
  destructive: 'oklch(0.592 0.22 25)',
  success: 'oklch(0.7 0.18 155)',
  warning: 'oklch(0.82 0.15 85)',
} as const satisfies Record<string, OklchColor>;

export interface GenerateThemeOptions {
  /** The one colour the palette is built from. Sets hue and peak chroma. */
  brand: OklchColor;
  /** Hue of the neutral ramp, in degrees. Defaults to the shipped 250. */
  grey?: number;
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
 * step that clears 3:1 is `grey.500` at 5.27:1 — subtle hairlines would become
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
 * Picks the surface tone closest to `targetL` on which `foreground` still
 * clears the text threshold.
 *
 * Accessibility is the contract and the look is the point, so the tone moves
 * rather than the text: a violet button keeps white lettering and gets darker
 * until white passes, instead of keeping its lightness and flipping to black.
 * `targetL` is the shipped lightness, so a role that already passes does not
 * move at all.
 *
 * Returns `undefined` when no step on the ramp can carry that foreground, which
 * leaves the caller to try the other one.
 */
export function pickSurfaceTone(
  ramp: Partial<Record<number, OklchColor>>,
  targetL: number,
  foreground: OklchColor
): OklchColor | undefined {
  for (const candidate of nearestSteps(ramp, targetL)) {
    if (contrastRatio(foreground, candidate) >= TEXT_CONTRAST_MIN) {
      return candidate;
    }
  }
  return undefined;
}

/**
 * Resolves one filled surface and the text on it.
 *
 * Tries the intended foreground first and only swaps to the alternate when no
 * tone on the ramp can carry it. Throws if neither works — a palette that
 * cannot meet the floor is a build failure, never a shipped compromise.
 */
export function resolveSurface(
  role: string,
  ramp: Partial<Record<number, OklchColor>>,
  targetL: number,
  intended: OklchColor,
  alternate: OklchColor,
  source?: OklchColor
): { surface: OklchColor; foreground: OklchColor } {
  // The source colour is tried before any ramp step. Snapping to a step moves
  // chroma as well as lightness, because the ramp ties the two together — the
  // shipped warning (L 0.82, C 0.15) has no step at its lightness, so snapping
  // would pale it to C 0.0789. A role that already meets the floor keeps its
  // exact shipped value.
  if (source && contrastRatio(intended, source) >= TEXT_CONTRAST_MIN) {
    return { surface: source, foreground: intended };
  }
  const preferred = pickSurfaceTone(ramp, targetL, intended);
  if (preferred) {
    return { surface: preferred, foreground: intended };
  }
  if (source && contrastRatio(alternate, source) >= TEXT_CONTRAST_MIN) {
    return { surface: source, foreground: alternate };
  }
  const fallback = pickSurfaceTone(ramp, targetL, alternate);
  if (fallback) {
    return { surface: fallback, foreground: alternate };
  }
  throw new RangeError(
    `no tone on the ${role} ramp clears ${TEXT_CONTRAST_MIN}:1 with either foreground`
  );
}

/**
 * Picks the focus-ring tone closest to `targetL` that clears the non-text
 * threshold against every surface a ring can be drawn on.
 *
 * The ring cannot simply inherit primary's tone: in dark mode primary darkens
 * so white lettering passes, and a dark violet ring on a dark card measures
 * 2.10:1 against muted. The indicator has its own job, so it gets its own tone.
 */
export function resolveRing(
  ramp: Partial<Record<number, OklchColor>>,
  targetL: number,
  surfaces: readonly OklchColor[]
): OklchColor {
  for (const candidate of nearestSteps(ramp, targetL)) {
    const clears = surfaces.every(
      (surface) => contrastRatio(candidate, surface) >= NON_TEXT_CONTRAST_MIN
    );
    if (clears) {
      return candidate;
    }
  }
  throw new RangeError(
    `no tone on the brand ramp clears ${NON_TEXT_CONTRAST_MIN}:1 against every surface`
  );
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

/**
 * Lightness each filled surface sits at in the shipped palette, and which
 * foreground it is meant to carry. Holding these keeps the regenerated palette
 * recognisable: a role that already meets the floor does not move.
 */
const SURFACE_INTENT = {
  primary: { targetL: 0.592, text: 'light' },
  destructive: { targetL: 0.592, text: 'light' },
  success: { targetL: 0.7, text: 'light' },
  warning: { targetL: 0.82, text: 'dark' },
} as const;

function buildRoles(
  mode: ThemeMode,
  brand: Partial<Record<number, OklchColor>>,
  grey: Partial<Record<number, OklchColor>>,
  semantic: Record<
    'destructive' | 'success' | 'warning',
    Partial<Record<number, OklchColor>>
  >,
  sources: Record<'brand' | 'destructive' | 'success' | 'warning', OklchColor>
): RoleTokens {
  const white = toSrgbGamut('oklch(1 0 0)');
  const offWhite = toSrgbGamut('oklch(0.985 0 0)');
  const light = mode === 'light';

  const onLight = grey[900]!;
  const onDark = offWhite;
  const intended = (kind: 'light' | 'dark') =>
    kind === 'light' ? onDark : onLight;
  const alternate = (kind: 'light' | 'dark') =>
    kind === 'light' ? onLight : onDark;

  const filled = (
    role: keyof typeof SURFACE_INTENT,
    ramp: Partial<Record<number, OklchColor>>,
    source: OklchColor
  ) => {
    const { targetL, text } = SURFACE_INTENT[role];
    return resolveSurface(
      role,
      ramp,
      targetL,
      intended(text),
      alternate(text),
      source
    );
  };

  const primary = filled('primary', brand, sources.brand);

  const destructive = filled(
    'destructive',
    semantic.destructive,
    sources.destructive
  );
  const success = filled('success', semantic.success, sources.success);
  const warning = filled('warning', semantic.warning, sources.warning);

  // A visible filled surface, so it sits further from the background than
  // `accent` does, and moves between modes as every other surface role does.
  const secondaryTargetL = light ? 0.9 : 0.38;
  const secondary = resolveSurface(
    'secondary',
    brand,
    secondaryTargetL,
    light ? onLight : grey[100]!,
    light ? onDark : onLight
  );

  const accentTargetL = light ? 0.955 : 0.3;
  const accent = resolveSurface(
    'accent',
    brand,
    accentTargetL,
    light ? onLight : grey[100]!,
    light ? onDark : onLight
  );

  const mutedRamp: OklchColor[] = light
    ? [grey[400]!, grey[500]!, grey[600]!, grey[700]!, grey[800]!, grey[900]!]
    : [grey[500]!, grey[400]!, grey[300]!, grey[200]!, grey[100]!, grey[50]!];

  const background = light ? grey[50]! : grey[900]!;
  const surface = light ? white : grey[800]!;
  const bodyText = light ? grey[900]! : grey[100]!;
  const muted = light ? grey[100]! : grey[700]!;

  return {
    background,
    foreground: bodyText,
    card: surface,
    'card-foreground': bodyText,
    popover: surface,
    'popover-foreground': bodyText,
    primary: primary.surface,
    'primary-foreground': primary.foreground,
    secondary: secondary.surface,
    'secondary-foreground': secondary.foreground,
    muted,
    'muted-foreground': pickMutedForeground(muted, mutedRamp),
    accent: accent.surface,
    'accent-foreground': accent.foreground,
    destructive: destructive.surface,
    'destructive-foreground': destructive.foreground,
    success: success.surface,
    'success-foreground': success.foreground,
    warning: warning.surface,
    'warning-foreground': warning.foreground,
    border: light ? grey[200]! : grey[700]!,
    input: light ? grey[200]! : grey[700]!,
    ring: resolveRing(brand, SURFACE_INTENT.primary.targetL, [
      background,
      surface,
      muted,
    ]),
  };
}

/**
 * Builds a complete `TokenSet` from one brand colour.
 *
 * Throws if any foreground/background pair measures below 4.5:1, naming every
 * offending pair. A palette that cannot pass is a build failure, not a
 * review finding.
 */
export function generateTheme(options: GenerateThemeOptions): TokenSet {
  const brand = generateScale(options.brand);
  const grey = generateGreyScale(options.grey);
  const semantic = {
    destructive: generateScale(SEMANTIC_BRANDS.destructive),
    success: generateScale(SEMANTIC_BRANDS.success),
    warning: generateScale(SEMANTIC_BRANDS.warning),
  };

  const sources = {
    brand: toSrgbGamut(options.brand),
    destructive: toSrgbGamut(SEMANTIC_BRANDS.destructive),
    success: toSrgbGamut(SEMANTIC_BRANDS.success),
    warning: toSrgbGamut(SEMANTIC_BRANDS.warning),
  };

  const roles: Record<ThemeMode, RoleTokens> = {
    light: buildRoles('light', brand, grey, semantic, sources),
    dark: buildRoles('dark', brand, grey, semantic, sources),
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
      grey,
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
