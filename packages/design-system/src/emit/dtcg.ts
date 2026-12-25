import type { OklchColor, ThemeMode, TokenSet } from '../types';
import { roleOrder, roleRefs } from '../tokens/roles';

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

  const role: DtcgGroup = {};
  for (const mode of ['light', 'dark'] as ThemeMode[]) {
    const modeGroup: DtcgGroup = {};
    for (const name of roleOrder) {
      modeGroup[name] = colorToken(`{color.${roleRefs[mode][name]}}`);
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
