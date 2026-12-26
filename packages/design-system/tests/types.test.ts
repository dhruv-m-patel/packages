import { describe, expect, it } from 'vitest';
import {
  isOklchColor,
  parseOklch,
  type OklchColor,
  type RoleTokens,
} from '../src/types';

describe('OklchColor', () => {
  it('rejects a non-OKLCH literal at compile time', () => {
    // @ts-expect-error a hex literal is not assignable to OklchColor
    const hex: OklchColor = '#7c3aed';
    // @ts-expect-error a named colour is not assignable to OklchColor
    const named: OklchColor = 'rebeccapurple';
    // @ts-expect-error an rgb() literal is not assignable to OklchColor
    const rgb: OklchColor = 'rgb(124 58 237)';
    expect([hex, named, rgb]).toHaveLength(3);
  });

  it('accepts an OKLCH literal', () => {
    const ok: OklchColor = 'oklch(0.592 0.19 292)';
    expect(isOklchColor(ok)).toBe(true);
  });

  it('narrows only three-channel oklch values', () => {
    expect(isOklchColor('oklch(0.592 0.19 292)')).toBe(true);
    expect(isOklchColor('oklch(1 0 0)')).toBe(true);
    expect(isOklchColor('#7c3aed')).toBe(false);
    expect(isOklchColor('oklch(0.6 0.2 280 / 50%)')).toBe(false);
  });

  it('parses channels', () => {
    expect(parseOklch('oklch(0.592 0.19 292)')).toEqual({
      l: 0.592,
      c: 0.19,
      h: 292,
    });
  });

  it('throws on a cast value with the wrong shape', () => {
    const bad = 'oklch(var(--x))' as OklchColor;
    expect(() => parseOklch(bad)).toThrow(TypeError);
  });
});

describe('RoleTokens', () => {
  it('admits a consumer-defined role through the index signature', () => {
    const roles: Pick<RoleTokens, 'primary'> & Record<string, OklchColor> = {
      primary: 'oklch(0.592 0.19 292)',
      'brand-tertiary': 'oklch(0.7 0.1 160)',
    };
    expect(roles['brand-tertiary']).toBe('oklch(0.7 0.1 160)');
  });
});
