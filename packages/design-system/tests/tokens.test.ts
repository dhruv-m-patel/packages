import { describe, expect, it } from 'vitest';
import {
  flattenPrimitives,
  primitives,
  resolvePrimitive,
} from '../src/tokens/primitives';
import {
  DEFAULT_BRAND,
  defaultTokenSet,
  legacyTokenSet,
  resolveRoles,
  roleOrder,
  roleRefs,
} from '../src/tokens/roles';
import {
  findContrastFailures,
  findNonTextFailures,
} from '../src/generate/theme';
import { contrastRatio } from '../src/generate/contrast';
import { inGamut } from 'culori';
import { isOklchColor } from '../src/types';
import { emitSemanticCss } from '../src/emit/css';
import { emitTailwindCss } from '../src/emit/tailwind';

const inSrgb = inGamut('rgb');

describe('primitives', () => {
  it('declares every value exactly once', () => {
    const flat = flattenPrimitives();
    const byValue = new Map<string, string[]>();
    for (const [path, value] of Object.entries(flat)) {
      byValue.set(value, [...(byValue.get(value) ?? []), path]);
    }
    const duplicates = [...byValue.entries()].filter(
      ([, paths]) => paths.length > 1
    );
    expect(duplicates).toEqual([]);
  });

  it('declares only OKLCH values', () => {
    for (const [path, value] of Object.entries(flattenPrimitives())) {
      expect(isOklchColor(value), `${path} = ${value}`).toBe(true);
    }
  });

  it('resolves a path to its value', () => {
    expect(resolvePrimitive('violet.500')).toBe('oklch(0.592 0.19 292)');
    expect(resolvePrimitive('white')).toBe('oklch(1 0 0)');
  });

  it('throws naming an unknown path', () => {
    expect(() => resolvePrimitive('violet.550')).toThrow(
      'no such primitive: violet.550'
    );
  });

  it('keeps the grey ramp monotonically darkening', () => {
    const steps = Object.entries(primitives.grey).map(([step, value]) => ({
      step: Number(step),
      l: Number(/^oklch\((\d*\.?\d+)/.exec(value)?.[1]),
    }));
    const sorted = [...steps].sort((a, b) => a.step - b.step);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i].l, `grey.${sorted[i].step}`).toBeLessThan(
        sorted[i - 1].l
      );
    }
  });
});

describe('roles', () => {
  it('resolves every role in every mode to a declared primitive', () => {
    const declared = new Set(Object.values(flattenPrimitives()));
    for (const mode of ['light', 'dark'] as const) {
      for (const role of roleOrder) {
        const path = roleRefs[mode][role];
        expect(() => resolvePrimitive(path), `${mode}.${role}`).not.toThrow();
        expect(declared.has(resolvePrimitive(path)), `${mode}.${role}`).toBe(
          true
        );
      }
    }
  });

  it('defines the same role set in both modes', () => {
    expect(Object.keys(roleRefs.dark).sort()).toEqual(
      Object.keys(roleRefs.light).sort()
    );
  });

  it('restates no colour literal — every role is a reference', () => {
    for (const mode of ['light', 'dark'] as const) {
      for (const path of Object.values(roleRefs[mode])) {
        expect(isOklchColor(path), path).toBe(false);
      }
    }
  });

  it('reproduces the shipped light palette exactly', () => {
    expect(resolveRoles('light')).toEqual({
      background: 'oklch(0.985 0.002 247)',
      foreground: 'oklch(0.175 0.015 250)',
      card: 'oklch(1 0 0)',
      'card-foreground': 'oklch(0.175 0.015 250)',
      popover: 'oklch(1 0 0)',
      'popover-foreground': 'oklch(0.175 0.015 250)',
      primary: 'oklch(0.592 0.19 292)',
      'primary-foreground': 'oklch(0.985 0 0)',
      secondary: 'oklch(0.78 0.12 230)',
      'secondary-foreground': 'oklch(0.175 0.015 250)',
      muted: 'oklch(0.965 0.002 247)',
      'muted-foreground': 'oklch(0.506 0.015 250)',
      accent: 'oklch(0.955 0.03 292)',
      'accent-foreground': 'oklch(0.175 0.015 250)',
      destructive: 'oklch(0.592 0.22 25)',
      'destructive-foreground': 'oklch(0.985 0 0)',
      success: 'oklch(0.7 0.18 155)',
      'success-foreground': 'oklch(0.985 0 0)',
      warning: 'oklch(0.82 0.15 85)',
      'warning-foreground': 'oklch(0.175 0.015 250)',
      border: 'oklch(0.905 0.005 250)',
      input: 'oklch(0.905 0.005 250)',
      ring: 'oklch(0.592 0.19 292)',
    });
  });

  it('reproduces the shipped dark palette exactly', () => {
    expect(resolveRoles('dark')).toEqual({
      background: 'oklch(0.175 0.015 250)',
      foreground: 'oklch(0.965 0.002 247)',
      card: 'oklch(0.26 0.015 250)',
      'card-foreground': 'oklch(0.965 0.002 247)',
      popover: 'oklch(0.26 0.015 250)',
      'popover-foreground': 'oklch(0.965 0.002 247)',
      primary: 'oklch(0.592 0.19 292)',
      'primary-foreground': 'oklch(0.985 0 0)',
      secondary: 'oklch(0.78 0.12 230)',
      'secondary-foreground': 'oklch(0.175 0.015 250)',
      muted: 'oklch(0.35 0.015 250)',
      'muted-foreground': 'oklch(0.7 0.015 250)',
      accent: 'oklch(0.3 0.04 292)',
      'accent-foreground': 'oklch(0.965 0.002 247)',
      destructive: 'oklch(0.592 0.22 25)',
      'destructive-foreground': 'oklch(0.985 0 0)',
      success: 'oklch(0.7 0.18 155)',
      'success-foreground': 'oklch(0.985 0 0)',
      warning: 'oklch(0.82 0.15 85)',
      'warning-foreground': 'oklch(0.175 0.015 250)',
      border: 'oklch(0.35 0.01 250)',
      input: 'oklch(0.35 0.01 250)',
      ring: 'oklch(0.592 0.19 292)',
    });
  });

  it('carries 12 roles that genuinely differ between modes', () => {
    const light = resolveRoles('light');
    const dark = resolveRoles('dark');
    const differing = roleOrder.filter((role) => light[role] !== dark[role]);
    expect(differing).toHaveLength(12);
  });
});

describe('legacyTokenSet', () => {
  it('assembles primitives, both role sets and dimensions', () => {
    const set = legacyTokenSet();
    expect(Object.keys(set.roles)).toEqual(['light', 'dark']);
    expect(set.primitives).toBe(primitives);
    expect(Object.keys(set.dimensions)).toEqual([
      'radius',
      'shadow',
      'font',
      'duration',
      'ease',
    ]);
    expect(set.dimensions.radius.md).toBe('0.375rem');
  });
});

describe('defaultTokenSet — regenerated through the gates', () => {
  const generated = defaultTokenSet();
  const legacy = legacyTokenSet();

  it('is built from the shipped brand colour', () => {
    expect(DEFAULT_BRAND).toBe('oklch(0.592 0.19 292)');
  });

  it('clears every text and non-text pair in both modes', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(findContrastFailures(generated.roles[mode]), mode).toEqual([]);
      expect(findNonTextFailures(generated.roles[mode]), mode).toEqual([]);
    }
  });

  it('fixes the pairs the legacy palette failed', () => {
    const wasFailing: Array<[string, string]> = [
      ['success', 'success-foreground'],
      ['primary', 'primary-foreground'],
      ['destructive', 'destructive-foreground'],
    ];
    for (const mode of ['light', 'dark'] as const) {
      for (const [surface, text] of wasFailing) {
        expect(
          contrastRatio(legacy.roles[mode][text], legacy.roles[mode][surface]),
          `legacy ${mode}.${surface}`
        ).toBeLessThan(4.5);
        expect(
          contrastRatio(
            generated.roles[mode][text],
            generated.roles[mode][surface]
          ),
          `generated ${mode}.${surface}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it('keeps light lettering on every saturated surface', () => {
    for (const mode of ['light', 'dark'] as const) {
      for (const role of ['primary', 'destructive', 'success'] as const) {
        expect(
          generated.roles[mode][`${role}-foreground`],
          `${mode}.${role}`
        ).toBe('oklch(0.985 0 0)');
      }
    }
  });

  it('leaves warning at its shipped value', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(generated.roles[mode].warning).toBe('oklch(0.82 0.15 85)');
    }
  });

  it('derives secondary from the brand hue, not a fixed one', () => {
    const brandHue = 292;
    for (const mode of ['light', 'dark'] as const) {
      const hue = Number(
        /oklch\([\d.]+ [\d.]+ ([\d.]+)\)/.exec(
          generated.roles[mode].secondary
        )?.[1]
      );
      expect(hue, mode).toBe(brandHue);
    }
  });

  it('moves secondary between modes, so the theme toggle reaches it', () => {
    // Held at one fixed lightness it was byte-identical in both modes, which
    // read as the toggle doing nothing to anything using the role.
    expect(generated.roles.light.secondary).not.toBe(
      generated.roles.dark.secondary
    );
  });

  it('keeps secondary distinguishable from accent in both modes', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(generated.roles[mode].secondary, mode).not.toBe(
        generated.roles[mode].accent
      );
    }
  });

  it('keeps the status roles off the brand hue, because a status is not a brand', () => {
    for (const mode of ['light', 'dark'] as const) {
      for (const role of ['destructive', 'success', 'warning'] as const) {
        const hue = Number(
          /oklch\([\d.]+ [\d.]+ ([\d.]+)\)/.exec(
            generated.roles[mode][role]
          )?.[1]
        );
        expect(hue, `${mode}.${role}`).not.toBe(292);
      }
    }
  });

  it('moves exactly the 21 recorded values', () => {
    const moved: string[] = [];
    for (const mode of ['light', 'dark'] as const) {
      for (const role of roleOrder) {
        if (legacy.roles[mode][role] !== generated.roles[mode][role]) {
          moved.push(`${mode}.${role}`);
        }
      }
    }
    expect(moved.sort()).toEqual(
      [
        'dark.accent',
        'dark.accent-foreground',
        'dark.border',
        'dark.card-foreground',
        'dark.destructive',
        'dark.foreground',
        'dark.input',
        'dark.muted-foreground',
        'dark.popover-foreground',
        'dark.primary',
        'dark.ring',
        'dark.success',
        'light.accent',
        'light.background',
        'light.destructive',
        'light.muted',
        'light.primary',
        'light.secondary',
        'light.success',
        'dark.secondary',
        'dark.secondary-foreground',
      ].sort()
    );
  });

  it('lands every generated value inside sRGB, unlike the legacy set', () => {
    const legacyOutOfGamut = Object.values(flattenPrimitives()).filter(
      (value) => !inSrgb(value)
    );
    expect(legacyOutOfGamut).toHaveLength(6);
    for (const mode of ['light', 'dark'] as const) {
      for (const role of roleOrder) {
        expect(
          inSrgb(generated.roles[mode][role]),
          `${mode}.${role} = ${generated.roles[mode][role]}`
        ).toBe(true);
      }
    }
  });
});

describe('sizing tokens', () => {
  const set = defaultTokenSet();

  const dimensionTokens = Object.entries(set.dimensions).flatMap(
    ([group, values]) =>
      Object.entries(values as Record<string, string>).map(([name, value]) => ({
        group,
        token: `${group}-${name}`,
        value,
      }))
  );

  const declaredValue = (css: string, token: string) =>
    new RegExp(`--${token}:\\s*([^;]+);`).exec(css)?.[1].trim();

  const emitters: Array<[string, string]> = [
    ['semantic.css', emitSemanticCss(set)],
    ['theme.css', emitTailwindCss(set)],
  ];

  it('declares every radius in rem', () => {
    for (const [label, css] of emitters) {
      for (const name of Object.keys(set.dimensions.radius)) {
        expect(
          declaredValue(css, `radius-${name}`),
          `${label} --radius-${name}`
        ).toMatch(/^\d*\.?\d+rem$/);
      }
    }
  });

  it('declares no px length outside a hairline shadow', () => {
    // A px length ignores the root font size, so browser zoom and an enlarged
    // default font leave it behind while everything in rem grows around it.
    // Shadows are the one exception: they carry no layout, and a hairline edge
    // has to land on whole device pixels to read as an edge rather than a smear.
    for (const [label, css] of emitters) {
      for (const { group, token } of dimensionTokens) {
        const value = declaredValue(css, token);
        expect(value, `${label} --${token}`).toBeDefined();
        if (!/\dpx/.test(value as string)) continue;
        expect(group, `${label} --${token}: ${value}`).toBe('shadow');
        for (const [, length] of (value as string).matchAll(/(\d*\.?\d+)px/g)) {
          expect(
            Number(length),
            `${label} --${token}: ${value}`
          ).toBeLessThanOrEqual(2);
        }
      }
    }
  });
});
