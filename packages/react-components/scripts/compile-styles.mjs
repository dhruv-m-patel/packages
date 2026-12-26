import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Builds the stylesheet this package ships. Shared by the build script and by
 * the test that guards it, so the test never depends on `dist/` existing.
 *
 * Two jobs:
 *
 * 1. Inline the design-system sheets. `src/styles/theme.css` imports them by
 *    package specifier, which Vite resolves in dev and in Storybook, but a bare
 *    specifier is not valid CSS — a consumer loading the file through a plain
 *    `<link>` would get dead imports.
 *
 * 2. Append the utility classes the components actually use, compiled here
 *    rather than in the consumer's build. Without this a consumer must add
 *    `@source` lines pointing into this package's `dist/`, because Tailwind only
 *    generates utilities for class names it can see and the library ships
 *    pre-built. Missing that line is silent: the build succeeds and the
 *    components render unstyled.
 *
 * Tailwind's own `theme` layer is deliberately dropped. The consumer owns
 * `@import 'tailwindcss'` and may have customised their theme; shipping ours
 * would redeclare those variables and could override theirs on source order.
 * The appended utilities reference `var(--primary)` and `var(--radius-md)`,
 * which come from the design-system tokens inlined above, while Tailwind's own
 * scales (`--text-2xl` and friends) come from the consumer's Tailwind — which
 * is why `tailwindcss` stays a peer dependency.
 */
const require = createRequire(import.meta.url);
const { compile } = require('tailwindcss');
const { Scanner } = require('@tailwindcss/oxide');

export const packageRoot = path.join(import.meta.dirname, '..');

const IMPORT = /^@import\s+'([^']+)';$/gm;

/**
 * Keeps every layer except `theme`, which the consumer's Tailwind owns, plus
 * the top-level `@property` declarations.
 *
 * Those declarations are not optional decoration. Tailwind v4 implements
 * `translate`, `rotate`, `scale`, shadows and border styles by writing a
 * `--tw-*` custom property and then reading several of them back in one
 * declaration — `translate: var(--tw-translate-x) var(--tw-translate-y)`. Only
 * the axis being set gets a value, so the others rely on the `initial-value` in
 * their `@property` rule. Without it `var()` resolves to nothing, the whole
 * declaration is invalid at computed-value time, and the utility silently does
 * nothing: a Switch thumb that never slides, a dropdown that never offsets.
 *
 * Tailwind emits them outside any layer, so collecting layers alone dropped
 * them. They are safe to ship: the names are Tailwind-internal and carry no
 * theme values, so they cannot collide with a consumer's customised theme.
 */
function withoutThemeLayer(css) {
  const blocks = [];
  for (const rule of css.matchAll(/@property\s+--[\w-]+\s*\{[^}]*\}/g)) {
    blocks.push(rule[0]);
  }
  const marker = /@layer\s+([a-z-]+)\s*\{/g;
  let match;
  while ((match = marker.exec(css)) !== null) {
    let depth = 1;
    let index = marker.lastIndex;
    while (index < css.length && depth > 0) {
      if (css[index] === '{') depth += 1;
      else if (css[index] === '}') depth -= 1;
      index += 1;
    }
    if (match[1] !== 'theme') {
      blocks.push(css.slice(match.index, index));
    }
    marker.lastIndex = index;
  }
  return blocks.join('\n\n');
}

function inlineTokens() {
  const source = path.join(packageRoot, 'src', 'styles', 'theme.css');
  const inlined = readFileSync(source, 'utf8').replace(
    IMPORT,
    (_line, specifier) =>
      `/* inlined from ${specifier} */\n${readFileSync(
        require.resolve(specifier),
        'utf8'
      ).trim()}`
  );
  if (new RegExp(IMPORT.source, 'm').test(inlined)) {
    throw new Error('an @import survived inlining');
  }
  return inlined.trim();
}

/** Every utility class name the components reference. */
export function scanCandidates() {
  const scanner = new Scanner({
    sources: [
      {
        base: path.join(packageRoot, 'src'),
        pattern: '**/*.tsx',
        negated: false,
      },
    ],
  });
  return scanner.scan();
}

export async function buildStylesheet() {
  const tokens = inlineTokens();
  const candidates = scanCandidates();

  const compiler = await compile(
    [
      "@import 'tailwindcss/theme.css' layer(theme);",
      "@import 'tailwindcss/utilities.css' layer(utilities);",
      tokens,
    ].join('\n'),
    {
      base: packageRoot,
      loadStylesheet: async (id, base) => {
        const file = require.resolve(id, { paths: [base, packageRoot] });
        return {
          path: file,
          base: path.dirname(file),
          content: readFileSync(file, 'utf8'),
        };
      },
      loadModule: async () => {
        throw new Error('no JS plugins expected in the library stylesheet');
      },
    }
  );

  const utilities = withoutThemeLayer(compiler.build(candidates));
  if (!/\.bg-primary\s*\{[^}]*var\(--primary\)/.test(utilities)) {
    throw new Error('precompiled utilities are missing .bg-primary');
  }

  return {
    tokens,
    utilities,
    candidates,
    css: `${tokens}\n\n/* Precompiled utilities — the classes this library's own\n * components use, so consumers need no @source line. */\n${utilities}\n`,
  };
}
