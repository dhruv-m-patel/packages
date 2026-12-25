import { wcagContrast } from 'culori';
import type { OklchColor } from '../types';

/** WCAG 2.x text threshold for normal-size text. */
export const TEXT_CONTRAST_MIN = 4.5;

/** WCAG 2.2 SC 1.4.11 threshold for UI components and graphical objects. */
export const NON_TEXT_CONTRAST_MIN = 3;

/**
 * WCAG 2.x contrast ratio between two OKLCH colours.
 *
 * The ratio is defined on sRGB relative luminance, so the inputs are converted
 * for the measurement only — nothing is written back in sRGB (SC10).
 */
export function contrastRatio(a: OklchColor, b: OklchColor): number {
  return wcagContrast(a, b);
}

export function meetsTextContrast(
  foreground: OklchColor,
  background: OklchColor
): boolean {
  return contrastRatio(foreground, background) >= TEXT_CONTRAST_MIN;
}

export function meetsNonTextContrast(
  foreground: OklchColor,
  background: OklchColor
): boolean {
  return contrastRatio(foreground, background) >= NON_TEXT_CONTRAST_MIN;
}

export interface ContrastFailure {
  foreground: string;
  background: string;
  foregroundValue: OklchColor;
  backgroundValue: OklchColor;
  ratio: number;
  required: number;
}

/** Formats failures into a message that names every offending pair. */
export function describeFailures(failures: ContrastFailure[]): string {
  return failures
    .map(
      (f) =>
        `${f.foreground} on ${f.background} measures ${f.ratio.toFixed(2)}:1, ` +
        `needs ${f.required}:1 (${f.foregroundValue} on ${f.backgroundValue})`
    )
    .join('; ');
}
