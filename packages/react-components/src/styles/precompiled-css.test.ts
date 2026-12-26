import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
// Shared with scripts/build-styles.mjs so this test never needs dist/ to exist.
import { buildStylesheet, packageRoot } from '../../scripts/compile-styles.mjs';

let css: string;
let utilities: string;

beforeAll(async () => {
  ({ css, utilities } = await buildStylesheet());
}, 120_000);

/** Every class literal a CVA call or className string puts in the components. */
function componentClassNames(): Set<string> {
  const names = new Set<string>();
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return walk(full);
      return entry.name.endsWith('.tsx') &&
        !entry.name.includes('.test.') &&
        !entry.name.includes('.stories.')
        ? [full]
        : [];
    });

  for (const file of walk(path.join(packageRoot, 'src', 'components'))) {
    const source = readFileSync(file, 'utf8');
    for (const [, literal] of source.matchAll(/'([^']*)'/g)) {
      // A class literal is a run of utility-looking tokens. Skip anything with
      // a space-free single word that is obviously an identifier or a path.
      if (!/^[a-z0-9:\-[\]/.%_ ]+$/i.test(literal)) continue;
      for (const token of literal.split(/\s+/)) {
        if (
          /^(bg|text|border|rounded|shadow|ring|outline)-[a-z][\w-]*$/.test(
            token
          )
        ) {
          names.add(token);
        }
      }
    }
  }
  return names;
}

describe('precompiled utility CSS', () => {
  it('resolves .bg-primary to the role token', () => {
    expect(utilities).toMatch(
      /\.bg-primary\s*\{[^}]*background-color:\s*var\(--primary\)/
    );
  });

  it('resolves a radius utility to the dimension token', () => {
    expect(utilities).toMatch(
      /\.rounded-md\s*\{[^}]*border-radius:\s*var\(--radius-md\)/
    );
  });

  it('includes the success role utilities the Toast now uses', () => {
    for (const utility of [
      'bg-success',
      'text-success-foreground',
      'border-success',
    ]) {
      expect(utilities, utility).toContain(`.${utility}`);
    }
  });

  it('has a rule for every colour and shape utility the components reference', () => {
    const referenced = componentClassNames();
    expect(referenced.size).toBeGreaterThan(20);
    const missing = [...referenced].filter(
      (name) => !utilities.includes(`.${name}`)
    );
    expect(missing).toEqual([]);
  });

  it('ships no Tailwind theme layer, which the consumer owns', () => {
    const layers = [...css.matchAll(/@layer\s+([a-z-]+)\s*\{/g)].map(
      (m) => m[1]
    );
    expect(layers).not.toContain('theme');
    expect(layers).toContain('utilities');
    expect(layers).toContain('ds-base');
  });

  it('carries the role tokens and all three mode states', () => {
    expect(css).toContain('--primary:');
    expect(css).toContain(':root');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain("[data-theme='dark']");
  });

  it('declares the @property rules its own utilities depend on', () => {
    // Tailwind writes one axis and reads several back —
    // `translate: var(--tw-translate-x) var(--tw-translate-y)` — so the axes it
    // does not set rely on the `initial-value` in their `@property` rule. Drop
    // those rules and `var()` resolves to nothing, the declaration is invalid at
    // computed-value time, and the utility silently does nothing: the Switch
    // thumb stops sliding with no error anywhere. Tailwind emits them outside
    // any layer, which is how they were lost once before.
    for (const property of [
      '--tw-translate-x',
      '--tw-translate-y',
      '--tw-border-style',
      '--tw-shadow',
    ]) {
      expect(css, property).toContain(`@property ${property}`);
    }
  });

  it('gives every --tw- property it reads an initial value', () => {
    const read = new Set(
      Array.from(css.matchAll(/var\((--tw-[\w-]+)\)/g), (match) => match[1])
    );
    const declared = new Set(
      Array.from(css.matchAll(/@property\s+(--tw-[\w-]+)/g), (m) => m[1])
    );
    const undeclared = [...read].filter((name) => !declared.has(name));
    expect(undeclared).toEqual([]);
  });

  it('leaves no unresolved package import in the shipped sheet', () => {
    expect(css).not.toMatch(/@import\s+'@dhruv-m-patel/);
    expect(css).not.toMatch(/@import\s+'tailwindcss/);
  });
});
