/**
 * An OKLCH colour literal. Typed as a template literal rather than `string` so a
 * hex or named colour is a compile error at every token declaration site — the
 * shipped palette's sRGB drift (SC10) is prevented by the compiler, not review.
 */
export type OklchColor = `oklch(${string})`;

/** Parsed OKLCH channels. Lightness 0–1, chroma >= 0, hue in degrees. */
export interface OklchChannels {
  l: number;
  c: number;
  h: number;
}

export type ThemeMode = 'light' | 'dark';

/** Steps present in the shipped scales. Not every scale defines every step. */
export type ScaleStep =
  | 50
  | 100
  | 200
  | 300
  | 400
  | 500
  | 600
  | 700
  | 800
  | 900
  | 950;

/** A primitive is a raw palette value. It carries no meaning and no mode. */
export type Primitive = OklchColor;

/** A named ramp of primitives keyed by scale step, e.g. `gray.500`. */
export type PrimitiveScale = Partial<Record<ScaleStep, Primitive>>;

/** A named group whose members are not scale steps, e.g. `surface.dark-border`. */
export type PrimitiveGroup = Record<string, Primitive>;

/** Primitives nest exactly one level: a singleton, a ramp, or a named group. */
export type PrimitiveTokens = Record<
  string,
  Primitive | PrimitiveScale | PrimitiveGroup
>;

/**
 * The role tier. Every key names a job, never a colour. The index signature is
 * deliberate: a consumer adds `brand-tertiary` without widening this type.
 */
export interface RoleTokens {
  background: OklchColor;
  foreground: OklchColor;
  card: OklchColor;
  'card-foreground': OklchColor;
  popover: OklchColor;
  'popover-foreground': OklchColor;
  primary: OklchColor;
  'primary-foreground': OklchColor;
  secondary: OklchColor;
  'secondary-foreground': OklchColor;
  muted: OklchColor;
  'muted-foreground': OklchColor;
  accent: OklchColor;
  'accent-foreground': OklchColor;
  destructive: OklchColor;
  'destructive-foreground': OklchColor;
  success: OklchColor;
  'success-foreground': OklchColor;
  warning: OklchColor;
  'warning-foreground': OklchColor;
  border: OklchColor;
  input: OklchColor;
  ring: OklchColor;
  [role: string]: OklchColor;
}

/** Non-colour design values. Shared across modes. */
export interface DimensionTokens {
  radius: Record<string, string>;
  shadow: Record<string, string>;
  font: Record<string, string>;
  duration: Record<string, string>;
  ease: Record<string, string>;
}

/** Everything an emitter needs: primitives, both role sets, and dimensions. */
export interface TokenSet {
  primitives: PrimitiveTokens;
  roles: Record<ThemeMode, RoleTokens>;
  dimensions: DimensionTokens;
}

const OKLCH_PATTERN =
  /^oklch\(\s*(\d*\.?\d+)\s+(\d*\.?\d+)\s+(\d*\.?\d+)\s*\)$/;

/** Narrows an arbitrary string to an `OklchColor`. */
export function isOklchColor(value: string): value is OklchColor {
  return OKLCH_PATTERN.test(value);
}

/**
 * Splits an `OklchColor` into channels. Throws on a value that carries the
 * right type but the wrong shape, which is reachable only through a cast.
 */
export function parseOklch(value: OklchColor): OklchChannels {
  const match = OKLCH_PATTERN.exec(value);
  if (!match) {
    throw new TypeError(`not a three-channel oklch() value: ${value}`);
  }
  return {
    l: Number(match[1]),
    c: Number(match[2]),
    h: Number(match[3]),
  };
}
