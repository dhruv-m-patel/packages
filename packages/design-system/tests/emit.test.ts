import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'tailwindcss';
import { describe, expect, it } from 'vitest';
import {
  FORCED_COLORS_ROLES,
  emitBaseCss,
  emitSemanticCss,
} from '../src/emit/css';
import { emitDesignMd } from '../src/emit/designmd';
import { emitDtcgTokens } from '../src/emit/dtcg';
import { emitPreflightCss } from '../src/emit/preflight.css';
import { emitTailwindCss } from '../src/emit/tailwind';
import { defaultTokenSet, roleOrder } from '../src/tokens/roles';

const set = defaultTokenSet();
const here = path.dirname(fileURLToPath(import.meta.url));
const require_ = createRequire(import.meta.url);

describe('emitSemanticCss', () => {
  const css = emitSemanticCss(set);

  it('emits all three mode states', () => {
    expect(css).toContain(':root {');
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain(":root:not([data-theme='light'])");
    expect(css).toContain(":root[data-theme='dark']");
  });

  it('emits no @import', () => {
    expect(css).not.toContain('@import');
  });

  it('emits every role in both states', () => {
    for (const role of roleOrder) {
      expect(css, role).toContain(`--${role}:`);
    }
    const darkPinned = css.slice(css.indexOf(":root[data-theme='dark']"));
    for (const role of roleOrder) {
      expect(darkPinned, role).toContain(`--${role}:`);
    }
  });

  it('emits unprefixed role names', () => {
    expect(css).toContain('--primary: oklch(0.545 0.19 292);');
    expect(css).not.toContain('--ds-primary');
    expect(css).not.toContain('--color-primary');
  });

  it('puts light in :root so first paint needs no script', () => {
    const root = css.slice(css.indexOf(':root {'), css.indexOf('@media'));
    expect(root).toContain('--background: oklch(0.985 0.002 250);');
  });

  it('is not wrapped in a cascade layer', () => {
    expect(css).not.toContain('@layer');
  });
});

describe('reduced motion', () => {
  const css = emitSemanticCss(set);

  it('emits the media query', () => {
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('collapses every duration inside it to 0ms', () => {
    const start = css.indexOf('@media (prefers-reduced-motion: reduce)');
    const block = css.slice(start, css.indexOf('}\n}', start));
    const durations = [...block.matchAll(/--duration-[\w-]+:\s*([^;]+);/g)].map(
      (match) => match[1].trim()
    );
    expect(durations.length).toBe(Object.keys(set.dimensions.duration).length);
    for (const value of durations) {
      expect(value).toBe('0ms');
    }
  });

  it('declares non-zero durations outside it', () => {
    expect(css).toContain('--duration-normal: 200ms;');
  });
});

describe('forced colors', () => {
  const css = emitSemanticCss(set);

  it('emits the block', () => {
    expect(css).toContain('@media (forced-colors: active)');
  });

  it('names every affected role', () => {
    const start = css.indexOf('@media (forced-colors: active)');
    const block = css.slice(start);
    for (const [role, system] of Object.entries(FORCED_COLORS_ROLES)) {
      expect(block, role).toContain(`--${role}: ${system};`);
    }
  });

  it('covers every role in the set', () => {
    expect(Object.keys(FORCED_COLORS_ROLES).sort()).toEqual(
      [...roleOrder].sort()
    );
  });

  it('opts no component out of the user preference', () => {
    expect(css).not.toContain('forced-color-adjust: none');
  });
});

describe('emitBaseCss', () => {
  const css = emitBaseCss(set);

  it('emits primitives, not roles', () => {
    expect(css).toContain('--brand-500: oklch(0.592 0.19 292);');
    expect(css).toContain('--white: oklch(1 0 0);');
    expect(css).toContain('--grey-900: oklch(0.175 0.015 250);');
    expect(css).not.toContain('--primary:');
  });

  it('emits no @import', () => {
    expect(css).not.toContain('@import');
  });
});

describe('emitPreflightCss', () => {
  const css = emitPreflightCss();

  it('is wholly inside @layer ds-base', () => {
    const body = css
      .split('\n')
      .filter((line) => line.trim() && !line.trim().startsWith('/*'));
    expect(body[0]).toBe('@layer ds-base {');
    expect(body[body.length - 1]).toBe('}');
    const inner = body.slice(1, -1).join('\n');
    expect(inner).not.toContain('@layer');
  });

  it('does not use Tailwind-owned layer names', () => {
    expect(css).not.toContain('@layer base');
  });

  it('carries the load-bearing border-color rule', () => {
    expect(css).toContain('border-color: var(--border);');
  });

  it('references only role and dimension tokens, never primitives', () => {
    const referenced = [...css.matchAll(/var\(--([\w-]+)\)/g)].map(
      (match) => match[1]
    );
    expect(referenced.length).toBeGreaterThan(0);
    const dimensionNames = Object.entries(set.dimensions).flatMap(
      ([group, values]) =>
        Object.keys(values as Record<string, string>).map(
          (name) => `${group}-${name}`
        )
    );
    const allowed = new Set([...roleOrder, ...dimensionNames]);
    for (const name of referenced) {
      expect(allowed.has(name), `var(--${name})`).toBe(true);
    }
  });
});

describe('emitTailwindCss', () => {
  const css = emitTailwindCss(set);

  it('emits @theme inline and no @import', () => {
    expect(css).toContain('@theme inline {');
    expect(css).not.toContain('@import');
  });

  it('maps the Tailwind colour namespace onto role tokens', () => {
    expect(css).toContain('--color-primary: var(--primary);');
  });

  it('emits the attribute-based dark variant', () => {
    expect(css).toContain(
      "@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));"
    );
    expect(css).not.toContain('.dark');
  });

  it('resolves .bg-primary to var(--primary) through the Tailwind compiler', async () => {
    const tailwindIndex = require_.resolve('tailwindcss/index.css');
    const compiler = await compile(
      `@import 'tailwindcss';\n${emitSemanticCss(set)}\n${css}`,
      {
        base: here,
        loadStylesheet: async (id: string, base: string) => {
          const file =
            id === 'tailwindcss'
              ? tailwindIndex
              : require_.resolve(id, { paths: [base] });
          return {
            path: file,
            base: path.dirname(file),
            content: readFileSync(file, 'utf8'),
          };
        },
        loadModule: async () => {
          throw new Error('no JS plugins expected');
        },
      }
    );

    const output = compiler.build(['bg-primary', 'rounded-md']);
    expect(output).toContain('background-color: var(--primary)');
    expect(output).toContain('border-radius: var(--radius-md)');
  });
});

describe('emitDtcgTokens', () => {
  const doc = emitDtcgTokens(set);
  const json = JSON.stringify(doc);

  it('collapses no colour to sRGB hex', () => {
    const values = [...json.matchAll(/"\$value":"([^"]+)"/g)].map((m) => m[1]);
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      expect(/^#[0-9a-f]{6}$/i.test(value), value).toBe(false);
    }
  });

  it('keeps primitives as oklch and roles as aliases', () => {
    expect(doc).toMatchObject({
      color: { brand: { 500: { $value: 'oklch(0.592 0.19 292)' } } },
      role: { light: { primary: { $value: '{color.brand.600}' } } },
    });
  });

  it('types dimensions', () => {
    expect(doc).toMatchObject({
      dimension: {
        radius: { md: { $type: 'dimension', $value: '0.375rem' } },
        font: { sans: { $type: 'fontFamily' } },
      },
    });
  });
});

describe('emitter snapshots', () => {
  it('base.css', () => expect(emitBaseCss(set)).toMatchSnapshot());
  it('semantic.css', () => expect(emitSemanticCss(set)).toMatchSnapshot());
  it('preflight.css', () => expect(emitPreflightCss()).toMatchSnapshot());
  it('theme.css', () => expect(emitTailwindCss(set)).toMatchSnapshot());
  it('tokens.json', () => expect(emitDtcgTokens(set)).toMatchSnapshot());
});

describe('emitSemanticCss scopes', () => {
  const scoped = emitSemanticCss(set, {
    selector: ":root[data-brand='ocean']",
    globals: false,
  });

  it('declares the roles on the selector it is given', () => {
    expect(scoped).toContain(":root[data-brand='ocean'] {");
    expect(scoped).not.toContain('\n:root {');
  });

  it('composes all three mode states onto that selector', () => {
    expect(scoped).toContain(
      ":root[data-brand='ocean']:not([data-theme='light']) {"
    );
    expect(scoped).toContain(":root[data-brand='ocean'][data-theme='dark'] {");
  });

  it('omits the global blocks when asked, so brands do not repeat them', () => {
    expect(scoped).not.toContain('prefers-reduced-motion');
    expect(scoped).not.toContain('forced-colors');
  });

  it('still emits the global blocks by default', () => {
    const withGlobals = emitSemanticCss(set, {
      selector: ":root[data-brand='ocean']",
    });
    expect(withGlobals).toContain('prefers-reduced-motion');
    expect(withGlobals).toContain('forced-colors');
  });

  it('defaults to :root, so existing callers are unaffected', () => {
    expect(emitSemanticCss(set)).toBe(
      emitSemanticCss(set, { selector: ':root' })
    );
  });

  it('carries the same role values at any scope', () => {
    const roles = (css: string) =>
      css.match(/--primary: [^;]+;/g)?.slice(0, 1) ?? [];
    expect(roles(scoped)).toEqual(roles(emitSemanticCss(set)));
  });

  it('outranks the unscoped block on specificity', () => {
    // Two scopes on one page rely on this: an attribute selector adds a
    // specificity class, so the branded block wins wherever both match,
    // whatever order the files are concatenated in.
    expect(":root[data-brand='ocean']".match(/\[/g)).toHaveLength(1);
  });
});

describe('emitDesignMd identity and cross-references', () => {
  const identity = { name: 'acme', description: 'The Acme palette' };

  it('uses the package defaults when no omissions are given', () => {
    const doc = emitDesignMd(set, identity);
    expect(doc).toContain('The package ships one font family');
    expect(doc).toContain('No component token tier');
  });

  it('takes an application’s own omission reasons instead', () => {
    const doc = emitDesignMd(set, {
      ...identity,
      omitted: [{ section: 'spacing', reason: 'Tailwind owns spacing here.' }],
    });
    expect(doc).toContain('Tailwind owns spacing here.');
    expect(doc).not.toContain('No component token tier');
    expect(doc).not.toContain('The package ships one font family');
  });

  it('links related documents under the overview', () => {
    const doc = emitDesignMd(set, {
      ...identity,
      related: [
        { label: 'Ocean', path: 'docs/design/ocean.md' },
        { label: 'Sunset', path: 'docs/design/sunset.md' },
      ],
    });
    expect(doc).toContain('- [Ocean](docs/design/ocean.md)');
    expect(doc).toContain('- [Sunset](docs/design/sunset.md)');
    expect(doc).toContain('ships more than one palette');
  });

  it('says nothing about other palettes when there are none', () => {
    expect(emitDesignMd(set, identity)).not.toContain('more than one palette');
  });

  it('quotes an apostrophe the way prettier does, or the drift gate never passes', () => {
    const doc = emitDesignMd(set, {
      ...identity,
      omitted: [{ section: 'spacing', reason: "Tailwind's own scale." }],
    });
    expect(doc).toContain('reason: "Tailwind\'s own scale."');
  });

  it('still doubles a quote when the value also carries a double quote', () => {
    const doc = emitDesignMd(set, {
      name: 'acme',
      description: 'It\'s the "real" one',
    });
    expect(doc).toContain("description: 'It''s the \"real\" one'");
  });
});
