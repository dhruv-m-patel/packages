import { readFileSync } from 'node:fs';
import type { RoleTokens, ThemeMode, TokenSet } from './types';
import { isOklchColor } from './types';
import { defaultTokenSet } from './tokens/roles';
import { describeFailures } from './generate/contrast';
import {
  findContrastFailures,
  findNonTextFailures,
  generateTheme,
} from './generate/theme';

/** Shape of a prestructured token file. Every field is optional. */
export interface TokenFile {
  roles?: Partial<Record<ThemeMode, Partial<Record<string, string>>>>;
  dimensions?: Partial<Record<string, Record<string, string>>>;
}

export interface DefineThemeOptions {
  /** Generate the palette from one brand colour. */
  brand?: `oklch(${string})`;
  /** Hue of the neutral ramp. Only meaningful alongside `brand`. */
  grey?: number;
  /** Base corner radius. Only meaningful alongside `brand`. */
  radius?: string;
  /** A token file, as a path to read or an already-parsed object. */
  tokens?: string | TokenFile;
}

function loadTokenFile(tokens: string | TokenFile): TokenFile {
  if (typeof tokens !== 'string') {
    return tokens;
  }
  const parsed: unknown = JSON.parse(readFileSync(tokens, 'utf8'));
  if (typeof parsed !== 'object' || parsed === null) {
    throw new TypeError(`token file is not an object: ${tokens}`);
  }
  return parsed as TokenFile;
}

/** Applies file role overrides onto a generated or default role set. */
function applyRoleOverrides(
  base: Record<ThemeMode, RoleTokens>,
  file: TokenFile
): Record<ThemeMode, RoleTokens> {
  const merged: Record<ThemeMode, RoleTokens> = {
    light: { ...base.light },
    dark: { ...base.dark },
  };
  for (const mode of ['light', 'dark'] as ThemeMode[]) {
    for (const [role, value] of Object.entries(file.roles?.[mode] ?? {})) {
      if (value === undefined) {
        continue;
      }
      if (!isOklchColor(value)) {
        throw new TypeError(
          `${mode}.${role} is not a three-channel oklch() value: ${value}`
        );
      }
      merged[mode][role] = value;
    }
  }
  return merged;
}

/**
 * Builds a `TokenSet` from a brand colour, a token file, or both (SC3).
 *
 * With both, file values win over generated ones role by role, so a brand can
 * supply the whole palette while a handful of roles stay hand-pinned. With
 * neither, the shipped default set is returned unchanged.
 *
 * The contrast gates run on the result, overrides included — a hand-pinned role
 * that breaks a pair is the defect this package exists to catch, so it throws
 * rather than shipping. Call the emitters directly to bypass the gate.
 */
export function defineTheme(options: DefineThemeOptions = {}): TokenSet {
  const base: TokenSet = options.brand
    ? generateTheme({
        brand: options.brand,
        grey: options.grey,
        radius: options.radius,
      })
    : defaultTokenSet();

  if (options.tokens === undefined) {
    return base;
  }

  const file = loadTokenFile(options.tokens);
  const roles = applyRoleOverrides(base.roles, file);

  const dimensions = { ...base.dimensions };
  for (const [group, values] of Object.entries(file.dimensions ?? {})) {
    dimensions[group as keyof typeof dimensions] = {
      ...dimensions[group as keyof typeof dimensions],
      ...values,
    };
  }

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
      `theme fails WCAG contrast after overrides: ${describeFailures(failures)}`
    );
  }

  return { ...base, roles, dimensions };
}
