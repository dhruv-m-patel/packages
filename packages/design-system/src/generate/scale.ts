import { clampChroma, inGamut, oklch } from 'culori';
import type { OklchColor, ScaleStep } from '../types';
import { parseOklch } from '../types';

/**
 * Lightness and chroma profile of a tonal ramp, taken from the shipped violet
 * scale so a generated ramp sits where the hand-authored one did. Chroma is
 * expressed as a fraction of the ramp's peak, so a brand with a lower maximum
 * chroma scales down rather than clipping.
 */
const RAMP: ReadonlyArray<{ step: ScaleStep; l: number; chromaRatio: number }> =
  [
    { step: 50, l: 0.955, chromaRatio: 0.03 / 0.19 },
    { step: 100, l: 0.93, chromaRatio: 0.045 / 0.19 },
    { step: 200, l: 0.87, chromaRatio: 0.07 / 0.19 },
    { step: 300, l: 0.8, chromaRatio: 0.1 / 0.19 },
    { step: 400, l: 0.7, chromaRatio: 0.15 / 0.19 },
    { step: 500, l: 0.592, chromaRatio: 1 },
    { step: 600, l: 0.545, chromaRatio: 1 },
    { step: 700, l: 0.46, chromaRatio: 0.18 / 0.19 },
    { step: 800, l: 0.38, chromaRatio: 0.15 / 0.19 },
    { step: 900, l: 0.3, chromaRatio: 0.12 / 0.19 },
  ];

const inSrgb = inGamut('rgb');

/** Rounds to 4 decimal places so emitted CSS stays readable and stable. */
function round(value: number): number {
  return Number(value.toFixed(4));
}

/**
 * Truncates chroma to 4 decimal places, never rounding up.
 *
 * Rounding a gamut-mapped chroma to the nearest 4th decimal can push it back
 * outside sRGB: `clampChroma` lands on 0.036474609 at L 0.93 / H 292, which is
 * in gamut, while 0.0365 is not. Flooring can only move chroma inward.
 */
function floorChroma(value: number): number {
  return Math.floor(value * 1e4) / 1e4;
}

/**
 * Maps one OKLCH colour into the sRGB gamut by reducing chroma only.
 *
 * Lightness and hue are preserved, so a mapped colour keeps its perceived
 * brightness and its hue identity — the two properties the contrast gates and
 * the brand reading depend on. `culori`'s `clampChroma` works in OKLCH, so the
 * value never round-trips through sRGB (SC10).
 */
export function toSrgbGamut(color: OklchColor): OklchColor {
  const channels = parseOklch(color);
  if (inSrgb(color)) {
    return `oklch(${round(channels.l)} ${floorChroma(channels.c)} ${round(
      channels.h
    )})`;
  }
  const clamped = oklch(clampChroma(color, 'oklch', 'rgb'));
  if (!clamped) {
    throw new TypeError(`could not gamut-map ${color}`);
  }
  return `oklch(${round(clamped.l)} ${floorChroma(clamped.c)} ${round(
    clamped.h ?? channels.h
  )})`;
}

export type GeneratedScale = Record<ScaleStep, OklchColor>;

/**
 * Builds a 50–900 tonal ramp from one brand colour.
 *
 * The brand colour sets hue and peak chroma; the ramp supplies the lightness
 * curve. Every step is gamut-mapped in OKLCH, so each one is renderable in sRGB
 * without the ramp losing its shape.
 */
export function generateScale(brand: OklchColor): Partial<GeneratedScale> {
  const { c: peakChroma, h: hue } = parseOklch(brand);
  const scale: Partial<GeneratedScale> = {};
  for (const { step, l, chromaRatio } of RAMP) {
    const candidate: OklchColor = `oklch(${round(l)} ${round(
      peakChroma * chromaRatio
    )} ${round(hue)})`;
    scale[step] = toSrgbGamut(candidate);
  }
  return scale;
}

/** Steps a generated ramp defines, ascending. */
export const scaleSteps: ScaleStep[] = RAMP.map((entry) => entry.step);

/** The neutral ramp's lightness curve, used when no grey is supplied. */
export const greyRamp: ReadonlyArray<{
  step: ScaleStep;
  l: number;
  c: number;
}> = [
  { step: 50, l: 0.985, c: 0.002 },
  { step: 100, l: 0.965, c: 0.002 },
  { step: 200, l: 0.905, c: 0.005 },
  { step: 300, l: 0.82, c: 0.01 },
  { step: 400, l: 0.7, c: 0.015 },
  { step: 500, l: 0.506, c: 0.015 },
  { step: 600, l: 0.42, c: 0.015 },
  { step: 700, l: 0.35, c: 0.015 },
  { step: 800, l: 0.26, c: 0.015 },
  { step: 900, l: 0.175, c: 0.015 },
  { step: 950, l: 0.1, c: 0.01 },
];

/** Builds the neutral ramp at a given hue, defaulting to the shipped 250deg. */
export function generateGreyScale(hue = 250): Partial<GeneratedScale> {
  const scale: Partial<GeneratedScale> = {};
  for (const { step, l, c } of greyRamp) {
    scale[step] = toSrgbGamut(`oklch(${l} ${c} ${round(hue)})`);
  }
  return scale;
}

export { oklch };

/** Ramp steps ordered by how close their lightness sits to `targetL`. */
export function nearestSteps(
  ramp: Partial<GeneratedScale>,
  targetL: number
): OklchColor[] {
  return Object.values(ramp)
    .filter((value): value is OklchColor => value !== undefined)
    .sort(
      (a, b) =>
        Math.abs(parseOklch(a).l - targetL) -
        Math.abs(parseOklch(b).l - targetL)
    );
}
