import { defineTheme } from '@dhruv-m-patel/design-system';
import type { TokenSet } from '@dhruv-m-patel/design-system';
import type { ColorPalette, ResolvedTheme } from './types';

export interface ResolvedOverrides {
  set: TokenSet;
  /** Roles whose override was refused because it failed a contrast floor. */
  dropped: string[];
}

/**
 * Applies role overrides to one mode, keeping only those that clear their
 * contrast floor.
 *
 * A value can be valid in one mode and not the other — no single `ring` clears
 * 3:1 against both white and dark `muted`, measured — and the gates re-run when
 * the mode changes. Letting `defineTheme` throw would then crash the host app
 * mid-session on a theme toggle, which is why the failing role falls back to the
 * generated default instead: what renders always passes, and the app keeps
 * running.
 *
 * An invalid *value* is a different thing from a value that fails contrast, and
 * is rethrown — `'#7c3aed'` where an `oklch()` string belongs is a mistake to
 * fix, not a tradeoff to absorb.
 */
export function resolveOverrides(
  overrides: Partial<ColorPalette>,
  mode: ResolvedTheme
): ResolvedOverrides {
  try {
    return {
      set: defineTheme({ tokens: { roles: { [mode]: overrides } } }),
      dropped: [],
    };
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }
  }

  // Add one role at a time, keeping each only while the gates still pass.
  // Order-dependent by nature: an earlier role may be what makes a later one
  // fail. Deterministic for a given object, which is what matters here.
  const accepted: Record<string, string> = {};
  const dropped: string[] = [];
  // A type predicate rather than a cast: `Partial<ColorPalette>` widens each
  // value to `string | undefined`, and filtering on the predicate narrows it
  // for the loop body instead of asserting it away.
  const entries = Object.entries(overrides).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string'
  );
  for (const [role, value] of entries) {
    try {
      defineTheme({
        tokens: { roles: { [mode]: { ...accepted, [role]: value } } },
      });
      accepted[role] = value;
    } catch (error) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
      dropped.push(role);
    }
  }

  return {
    set: defineTheme({ tokens: { roles: { [mode]: accepted } } }),
    dropped,
  };
}

/** Names the refused roles once, in development only. */
export function warnDropped(dropped: string[], mode: ResolvedTheme): void {
  if (dropped.length === 0) return;
  if (process.env.NODE_ENV === 'production') return;
  // eslint-disable-next-line no-console
  console.warn(
    `[design-system] ${mode} mode: ignored ${dropped
      .map((role) => `"${role}"`)
      .join(', ')} because the value fails its WCAG contrast floor in this ` +
      `mode. The generated default is used instead. Pick a value that clears ` +
      `the floor in both modes, or set it per mode with ThemeScope.`
  );
}
