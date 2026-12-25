import { describe, expect, it } from 'vitest';
// Shared with scripts/build-styles.mjs so this test never needs dist/ to exist.
import { buildStylesheet } from '../../scripts/compile-styles.mjs';

const css: string = buildStylesheet();

/**
 * These assertions pin what a
 * consumer gets from `@dhruv-m-patel/design-system-react/styles` alone — no
 * react-components, no Tailwind.
 */
describe('shipped stylesheet', () => {
  it('resolves every package import, so a plain <link> works', () => {
    expect(css).not.toMatch(/@import\s+'@dhruv-m-patel/);
    expect(css).not.toMatch(/@import\s+'tailwindcss/);
    expect(css).not.toMatch(/^@import/m);
  });

  it('declares the role tokens', () => {
    for (const role of [
      '--background',
      '--foreground',
      '--primary',
      '--ring',
    ]) {
      expect(css, role).toContain(`${role}:`);
    }
  });

  it('carries all three mode states, so first paint needs no script', () => {
    expect(css).toContain(':root');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain("[data-theme='dark']");
    expect(css).toContain("[data-theme='light']");
  });

  it('keeps element defaults in ds-base, not Tailwind-owned base', () => {
    expect(css).toContain('@layer ds-base');
    expect(css).not.toMatch(/@layer base\s*\{/);
  });

  it('ships no Tailwind utility mapping — this package binds React, not Tailwind', () => {
    expect(css).not.toContain('@theme');
    expect(css).not.toContain('--color-primary');
    expect(css).not.toContain('@custom-variant');
  });

  it('collapses motion under prefers-reduced-motion', () => {
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toMatch(/--duration-[a-z]+:\s*0ms/);
  });

  it('hands control to the user theme under forced-colors', () => {
    expect(css).toContain('forced-colors: active');
    expect(css).toMatch(/--foreground:\s*CanvasText/);
  });
});
