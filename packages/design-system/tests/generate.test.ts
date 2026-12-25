import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inGamut } from 'culori';
import { describe, expect, it } from 'vitest';
import { defineTheme } from '../src/define-theme';
import { defineThemeFromFile, readTokenFile } from '../src/node';
import {
  findContrastFailures,
  findNonTextFailures,
  generateTheme,
  pickForeground,
  pickMutedForeground,
  pickSurfaceTone,
  resolveRing,
  resolveSurface,
} from '../src/generate/theme';
import { resolveRoles } from '../src/tokens/roles';
import {
  NON_TEXT_CONTRAST_MIN,
  TEXT_CONTRAST_MIN,
  contrastRatio,
  describeFailures,
  meetsNonTextContrast,
  meetsTextContrast,
} from '../src/generate/contrast';
import {
  generateGreyScale,
  generateScale,
  nearestSteps,
  scaleSteps,
  toSrgbGamut,
} from '../src/generate/scale';
import { parseOklch, type OklchColor } from '../src/types';

const inSrgb = inGamut('rgb');
const VIOLET: OklchColor = 'oklch(0.592 0.19 292)';
const NEAR_WHITE: OklchColor = 'oklch(0.985 0 0)';

describe('contrastRatio', () => {
  it('matches the cross-check fixture', () => {
    // The plan records 4.22:1 from @google/design.md's independent parser;
    // culori measures 4.2148. The 0.005 gap is rounding in the original pass,
    // not a systematic offset — the ring fixtures below agree to 2 decimals.
    expect(contrastRatio(VIOLET, NEAR_WHITE)).toBeCloseTo(4.21, 2);
  });

  it('reproduces the shipped non-text ring measurements', () => {
    expect(contrastRatio(VIOLET, 'oklch(0.985 0.002 247)')).toBeCloseTo(
      4.22,
      2
    );
    expect(contrastRatio(VIOLET, 'oklch(0.175 0.015 250)')).toBeCloseTo(
      4.31,
      2
    );
  });

  it('measures the shipped success failure', () => {
    expect(
      contrastRatio('oklch(0.985 0 0)', 'oklch(0.7 0.18 155)')
    ).toBeLessThan(TEXT_CONTRAST_MIN);
  });

  it('is symmetric', () => {
    expect(contrastRatio(VIOLET, NEAR_WHITE)).toBeCloseTo(
      contrastRatio(NEAR_WHITE, VIOLET),
      10
    );
  });

  it('applies the two thresholds', () => {
    expect(meetsTextContrast('oklch(0.175 0.015 250)', NEAR_WHITE)).toBe(true);
    expect(meetsTextContrast(NEAR_WHITE, 'oklch(0.7 0.18 155)')).toBe(false);
    expect(meetsNonTextContrast(VIOLET, NEAR_WHITE)).toBe(true);
    expect(TEXT_CONTRAST_MIN).toBe(4.5);
    expect(NON_TEXT_CONTRAST_MIN).toBe(3);
  });

  it('names every offending pair', () => {
    const message = describeFailures([
      {
        foreground: 'success-foreground',
        background: 'success',
        foregroundValue: NEAR_WHITE,
        backgroundValue: 'oklch(0.7 0.18 155)',
        ratio: 2.3714,
        required: 4.5,
      },
    ]);
    expect(message).toContain('success-foreground on success');
    expect(message).toContain('2.37:1');
    expect(message).toContain('needs 4.5:1');
  });
});

describe('toSrgbGamut', () => {
  it('leaves an in-gamut colour alone', () => {
    expect(toSrgbGamut(VIOLET)).toBe('oklch(0.592 0.19 292)');
  });

  it('maps an out-of-gamut colour by reducing chroma only', () => {
    const wild: OklchColor = 'oklch(0.592 0.4 292)';
    expect(inSrgb(wild)).toBe(false);
    const mapped = toSrgbGamut(wild);
    expect(inSrgb(mapped)).toBe(true);
    const before = parseOklch(wild);
    const after = parseOklch(mapped);
    expect(after.l).toBeCloseTo(before.l, 3);
    expect(after.h).toBeCloseTo(before.h, 1);
    expect(after.c).toBeLessThan(before.c);
  });
});

describe('generateScale', () => {
  const scale = generateScale(VIOLET);

  it('emits every ramp step', () => {
    expect(
      Object.keys(scale)
        .map(Number)
        .sort((a, b) => a - b)
    ).toEqual(scaleSteps);
  });

  it('is monotonic in lightness', () => {
    const lightness = scaleSteps.map((step) => parseOklch(scale[step]!).l);
    for (let i = 1; i < lightness.length; i += 1) {
      expect(lightness[i], `step ${scaleSteps[i]}`).toBeLessThan(
        lightness[i - 1]
      );
    }
  });

  it('lands every step inside sRGB', () => {
    for (const step of scaleSteps) {
      expect(inSrgb(scale[step]!), `step ${step} = ${scale[step]}`).toBe(true);
    }
  });

  it('holds the brand hue across the ramp', () => {
    for (const step of scaleSteps) {
      expect(parseOklch(scale[step]!).h, `step ${step}`).toBeCloseTo(292, 1);
    }
  });

  it('reproduces the shipped ramp wherever the shipped value is renderable', () => {
    expect(scale[500]).toBe('oklch(0.592 0.19 292)');
    expect(scale[900]).toBe('oklch(0.3 0.12 292)');
    expect(scale[400]).toBe('oklch(0.7 0.15 292)');
  });

  it('pulls the three out-of-gamut shipped steps inside sRGB', () => {
    // violet.50/100/200 as hand-authored sit outside sRGB; a browser clamps
    // them at render, so the shipped stylesheet does not describe what ships.
    for (const [step, shipped] of [
      [50, 'oklch(0.955 0.03 292)'],
      [100, 'oklch(0.93 0.045 292)'],
      [200, 'oklch(0.87 0.07 292)'],
    ] as const) {
      expect(inSrgb(shipped), `shipped violet.${step}`).toBe(false);
      expect(inSrgb(scale[step]!), `generated violet.${step}`).toBe(true);
      expect(parseOklch(scale[step]!).c).toBeLessThan(parseOklch(shipped).c);
    }
  });

  it('scales chroma down for a lower-chroma brand', () => {
    const muted = generateScale('oklch(0.592 0.05 292)');
    expect(parseOklch(muted[500]!).c).toBeCloseTo(0.05, 4);
    expect(parseOklch(muted[50]!).c).toBeLessThan(parseOklch(scale[50]!).c);
  });

  it('gamut-maps a brand whose chroma exceeds sRGB', () => {
    const vivid = generateScale('oklch(0.592 0.45 292)');
    for (const step of scaleSteps) {
      expect(inSrgb(vivid[step]!), `step ${step} = ${vivid[step]}`).toBe(true);
    }
  });
});

describe('generateGreyScale', () => {
  it('reproduces the shipped neutral ramp', () => {
    const grey = generateGreyScale();
    expect(grey[50]).toBe('oklch(0.985 0.002 250)');
    expect(grey[500]).toBe('oklch(0.506 0.015 250)');
    expect(grey[900]).toBe('oklch(0.175 0.015 250)');
    expect(grey[950]).toBe('oklch(0.1 0.01 250)');
  });

  it('is monotonic and in gamut at any hue', () => {
    const grey = generateGreyScale(30);
    const steps = Object.keys(grey)
      .map(Number)
      .sort((a, b) => a - b);
    let previous = Infinity;
    for (const step of steps) {
      const value = grey[step as keyof typeof grey]!;
      const { l } = parseOklch(value);
      expect(l, `step ${step}`).toBeLessThan(previous);
      previous = l;
      expect(inSrgb(value), `step ${step} = ${value}`).toBe(true);
    }
  });
});

describe('generateTheme', () => {
  const VIOLET_BRAND: OklchColor = 'oklch(0.592 0.19 292)';

  it('cannot produce the shipped 2.37:1 success failure (SC2)', () => {
    const theme = generateTheme({ brand: 'oklch(0.7 0.18 155)' });
    for (const mode of ['light', 'dark'] as const) {
      const roles = theme.roles[mode];
      expect(
        contrastRatio(roles['success-foreground'], roles.success),
        `${mode}.success`
      ).toBeGreaterThanOrEqual(TEXT_CONTRAST_MIN);
    }
  });

  it('clears every text pair in both modes', () => {
    const theme = generateTheme({ brand: VIOLET_BRAND });
    for (const mode of ['light', 'dark'] as const) {
      expect(findContrastFailures(theme.roles[mode]), mode).toEqual([]);
    }
  });

  it('clears every gated non-text pair in both modes (SC15)', () => {
    const theme = generateTheme({ brand: VIOLET_BRAND });
    for (const mode of ['light', 'dark'] as const) {
      expect(findNonTextFailures(theme.roles[mode]), mode).toEqual([]);
    }
  });

  it('throws naming every offending pair', () => {
    const roles = resolveRoles('light');
    const failures = findContrastFailures(roles);
    expect(failures.map((f) => `${f.foreground} on ${f.background}`)).toContain(
      'success-foreground on success'
    );
    expect(describeFailures(failures)).toContain('needs 4.5:1');
  });

  it('accepts a neutral hue and a base radius', () => {
    const theme = generateTheme({
      brand: VIOLET_BRAND,
      grey: 30,
      radius: '0.75rem',
    });
    expect(parseOklch(theme.roles.light.background).h).toBeCloseTo(30, 1);
    expect(theme.dimensions.radius.lg).toBe('0.75rem');
  });

  it('picks the highest-contrast foreground', () => {
    const dark: OklchColor = 'oklch(0.3 0.1 292)';
    expect(
      pickForeground(dark, ['oklch(0.985 0 0)', 'oklch(0.175 0.015 250)'])
    ).toBe('oklch(0.985 0 0)');
  });

  it('picks the least-contrasting muted step that still passes', () => {
    const surface: OklchColor = 'oklch(0.965 0.002 250)';
    const ramp: OklchColor[] = [
      'oklch(0.7 0.015 250)',
      'oklch(0.506 0.015 250)',
      'oklch(0.175 0.015 250)',
    ];
    const picked = pickMutedForeground(surface, ramp);
    expect(picked).toBe('oklch(0.506 0.015 250)');
    expect(contrastRatio(picked, surface)).toBeGreaterThanOrEqual(
      TEXT_CONTRAST_MIN
    );
  });

  it('throws when no ramp step can clear the threshold', () => {
    expect(() =>
      pickMutedForeground('oklch(0.5 0 0)', ['oklch(0.52 0 0)'])
    ).toThrow(RangeError);
  });
});

describe('defineTheme (SC3)', () => {
  it('accepts a brand alone', () => {
    const theme = defineTheme({ brand: 'oklch(0.592 0.19 292)' });
    expect(parseOklch(theme.roles.light.primary).h).toBeCloseTo(292, 1);
  });

  it('accepts a token object alone, overriding the base', () => {
    const theme = defineTheme({
      brand: 'oklch(0.592 0.19 292)',
      tokens: { roles: { light: { ring: 'oklch(0.3 0.1 292)' } } },
    });
    expect(theme.roles.light.ring).toBe('oklch(0.3 0.1 292)');
  });

  it('accepts a brand and a file together, file winning per role', () => {
    const file = path.join(tmpdir(), `ds-tokens-${process.pid}.json`);
    writeFileSync(
      file,
      JSON.stringify({
        roles: { dark: { ring: 'oklch(0.8 0.1 292)' } },
        dimensions: { radius: { lg: '1rem' } },
      })
    );
    try {
      const theme = defineThemeFromFile(file, {
        brand: 'oklch(0.592 0.19 292)',
      });
      expect(theme.roles.dark.ring).toBe('oklch(0.8 0.1 292)');
      expect(theme.dimensions.radius.lg).toBe('1rem');
      expect(parseOklch(theme.roles.light.primary).h).toBeCloseTo(292, 1);
    } finally {
      rmSync(file, { force: true });
    }
  });

  it('returns the gated default set when given nothing', () => {
    expect(defineTheme().roles.light.primary).toBe('oklch(0.545 0.19 292)');
  });

  it('rejects a non-OKLCH override', () => {
    expect(() =>
      defineTheme({
        brand: 'oklch(0.592 0.19 292)',
        tokens: { roles: { light: { ring: '#7c3aed' } } },
      })
    ).toThrow(/not a three-channel oklch/);
  });

  it('rejects an override that breaks a contrast pair', () => {
    expect(() =>
      defineTheme({
        brand: 'oklch(0.592 0.19 292)',
        tokens: {
          roles: { light: { 'primary-foreground': 'oklch(0.6 0.1 292)' } },
        },
      })
    ).toThrow(/fails WCAG contrast/);
  });
});

describe('tone resolution fallbacks', () => {
  const GREY_900: OklchColor = 'oklch(0.175 0.015 250)';
  const OFF_WHITE: OklchColor = 'oklch(0.985 0 0)';

  it('returns undefined when no tone can carry the foreground', () => {
    expect(
      pickSurfaceTone({ 500: 'oklch(0.5 0 0)' }, 0.5, 'oklch(0.52 0 0)')
    ).toBeUndefined();
  });

  it('prefers the source colour when it already passes', () => {
    const source: OklchColor = 'oklch(0.82 0.15 85)';
    const resolved = resolveSurface(
      'warning',
      { 500: 'oklch(0.592 0.1 85)' },
      0.82,
      GREY_900,
      OFF_WHITE,
      source
    );
    expect(resolved).toEqual({ surface: source, foreground: GREY_900 });
  });

  it('falls back to a ramp step when the source fails', () => {
    const resolved = resolveSurface(
      'primary',
      { 600: 'oklch(0.545 0.19 292)' },
      0.592,
      OFF_WHITE,
      GREY_900,
      'oklch(0.592 0.19 292)'
    );
    expect(resolved.surface).toBe('oklch(0.545 0.19 292)');
    expect(resolved.foreground).toBe(OFF_WHITE);
  });

  it('falls back to the source with the alternate foreground', () => {
    const source: OklchColor = 'oklch(0.9 0.05 85)';
    const resolved = resolveSurface(
      'warning',
      { 500: 'oklch(0.88 0.05 85)' },
      0.9,
      OFF_WHITE,
      GREY_900,
      source
    );
    expect(resolved).toEqual({ surface: source, foreground: GREY_900 });
  });

  it('falls back to a ramp step with the alternate foreground', () => {
    const resolved = resolveSurface(
      'warning',
      { 500: 'oklch(0.95 0.02 85)' },
      0.95,
      OFF_WHITE,
      GREY_900
    );
    expect(resolved).toEqual({
      surface: 'oklch(0.95 0.02 85)',
      foreground: GREY_900,
    });
  });

  it('throws when neither foreground works anywhere on the ramp', () => {
    expect(() =>
      // On a 0.6 grey, off-white measures 3.78:1 and a 0.5 grey 1.52:1 —
      // neither clears 4.5:1, so there is no tone left to try.
      resolveSurface(
        'mid',
        { 500: 'oklch(0.6 0 0)' },
        0.6,
        OFF_WHITE,
        'oklch(0.5 0 0)'
      )
    ).toThrow(/clears 4.5:1 with either foreground/);
  });

  it('picks a ring tone that clears every surface', () => {
    const ring = resolveRing(
      { 400: 'oklch(0.7 0.15 292)', 600: 'oklch(0.545 0.19 292)' },
      0.592,
      [
        'oklch(0.175 0.015 250)',
        'oklch(0.26 0.015 250)',
        'oklch(0.35 0.015 250)',
      ]
    );
    expect(ring).toBe('oklch(0.7 0.15 292)');
  });

  it('throws when no ring tone clears every surface', () => {
    expect(() =>
      resolveRing({ 500: 'oklch(0.36 0.1 292)' }, 0.5, [
        'oklch(0.35 0.015 250)',
      ])
    ).toThrow(/clears 3:1 against every surface/);
  });

  it('orders ramp steps by distance from the target lightness', () => {
    expect(
      nearestSteps(
        { 50: 'oklch(0.9 0 0)', 500: 'oklch(0.5 0 0)', 900: 'oklch(0.2 0 0)' },
        0.52
      )
    ).toEqual(['oklch(0.5 0 0)', 'oklch(0.2 0 0)', 'oklch(0.9 0 0)']);
  });

  it('throws when a value cannot be gamut-mapped', () => {
    expect(() => toSrgbGamut('oklch(not a colour)' as OklchColor)).toThrow(
      TypeError
    );
  });
});

describe('node entry — filesystem access kept out of the browser bundle', () => {
  it('reads and parses a token file', () => {
    const file = path.join(tmpdir(), `ds-read-${process.pid}.json`);
    writeFileSync(
      file,
      JSON.stringify({ roles: { light: { ring: 'oklch(0.3 0.1 292)' } } })
    );
    try {
      expect(readTokenFile(file)).toEqual({
        roles: { light: { ring: 'oklch(0.3 0.1 292)' } },
      });
    } finally {
      rmSync(file, { force: true });
    }
  });

  it('rejects a file that does not hold an object', () => {
    const file = path.join(tmpdir(), `ds-bad-${process.pid}.json`);
    writeFileSync(file, 'null');
    try {
      expect(() => readTokenFile(file)).toThrow(/not an object/);
    } finally {
      rmSync(file, { force: true });
    }
  });

  it('keeps node:fs out of the isomorphic entry', () => {
    // A static `node:fs` import anywhere reachable from `src/index.ts` fails a
    // browser bundle outright: vite replaces the module with
    // `__vite-browser-external`, which exports nothing.
    const reachable = [
      'src/index.ts',
      'src/define-theme.ts',
      'src/tokens/roles.ts',
      'src/tokens/primitives.ts',
      'src/tokens/dimensions.ts',
      'src/generate/theme.ts',
      'src/generate/scale.ts',
      'src/generate/contrast.ts',
      'src/emit/css.ts',
      'src/emit/tailwind.ts',
      'src/emit/dtcg.ts',
      'src/emit/preflight.css.ts',
      'src/emit/designmd.ts',
      'src/types.ts',
    ];
    for (const file of reachable) {
      const source = readFileSync(
        path.join(import.meta.dirname, '..', file),
        'utf8'
      );
      expect(source, file).not.toMatch(/^import .*'node:(fs|path|url|os)'/m);
    }
  });
});
