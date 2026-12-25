import { describe, expect, it } from 'vitest';
import {
  flattenPrimitives,
  primitives,
  resolvePrimitive,
} from '../src/tokens/primitives';
import {
  defaultTokenSet,
  resolveRoles,
  roleOrder,
  roleRefs,
} from '../src/tokens/roles';
import { isOklchColor } from '../src/types';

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

  it('keeps the gray ramp monotonically darkening', () => {
    const steps = Object.entries(primitives.gray).map(([step, value]) => ({
      step: Number(step),
      l: Number(/^oklch\((\d*\.?\d+)/.exec(value)?.[1]),
    }));
    const sorted = [...steps].sort((a, b) => a.step - b.step);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i].l, `gray.${sorted[i].step}`).toBeLessThan(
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

describe('defaultTokenSet', () => {
  it('assembles primitives, both role sets and dimensions', () => {
    const set = defaultTokenSet();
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
