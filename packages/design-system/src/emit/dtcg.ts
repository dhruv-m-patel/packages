import type { OklchColor, ThemeMode, TokenSet } from '../types';
import { roleOrder } from '../tokens/roles';

export interface DtcgToken {
  $type: string;
  $value: string;
}

export interface DtcgGroup {
  [key: string]: DtcgToken | DtcgGroup;
}

function colorToken(value: OklchColor | string): DtcgToken {
  return { $type: 'color', $value: value };
}

/**
 * W3C Design Tokens Community Group format.
 *
 * Colours stay as `oklch()` strings rather than being converted to sRGB hex
 * (SC10). The shipped palette lives outside the sRGB gamut in places, so a hex
 * round-trip is lossy and silently changes the design. Tools that need hex can
 * convert downstream, where the loss is visible.
 *
 * Roles are emitted as DTCG aliases (`{color.violet.500}`) rather than resolved
 * values, so the primitive-to-role relationship survives the export.
 */
export function emitDtcgTokens(set: TokenSet): DtcgGroup {
  const color: DtcgGroup = {};
  for (const [group, value] of Object.entries(set.primitives)) {
    if (typeof value === 'string') {
      color[group] = colorToken(value);
      continue;
    }
    const members: DtcgGroup = {};
    for (const [step, member] of Object.entries(value)) {
      members[step] = colorToken(member as OklchColor);
    }
    color[group] = members;
  }

  // Reverse-lookup value -> primitive path, so a role emits as a DTCG alias
  // whatever produced the set. Reading the mapping off the set itself keeps
  // this correct for a generated palette, where group names differ from the
  // hand-authored ramps.
  const pathByValue = new Map<string, string>();
  for (const [group, value] of Object.entries(set.primitives)) {
    if (typeof value === 'string') {
      pathByValue.set(value, group);
      continue;
    }
    for (const [step, member] of Object.entries(value)) {
      if (!pathByValue.has(member as string)) {
        pathByValue.set(member as string, `${group}.${step}`);
      }
    }
  }

  const role: DtcgGroup = {};
  for (const mode of ['light', 'dark'] as ThemeMode[]) {
    const modeGroup: DtcgGroup = {};
    for (const name of roleOrder) {
      const value = set.roles[mode][name];
      const path = pathByValue.get(value);
      modeGroup[name] = colorToken(path ? `{color.${path}}` : value);
    }
    role[mode] = modeGroup;
  }

  const dimension: DtcgGroup = {};
  for (const [group, values] of Object.entries(set.dimensions) as [
    string,
    Record<string, string>,
  ][]) {
    const members: DtcgGroup = {};
    for (const [name, value] of Object.entries(values)) {
      members[name] = {
        $type: group === 'font' ? 'fontFamily' : 'dimension',
        $value: value,
      };
    }
    dimension[group] = members;
  }

  return { color, role, dimension };
}
