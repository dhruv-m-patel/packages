#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { emitBaseCss, emitSemanticCss } from './emit/css';
import { emitDesignMd } from './emit/designmd';
import type { DesignMdOptions } from './emit/designmd';
import { emitDtcgTokens } from './emit/dtcg';
import { emitPreflightCss } from './emit/preflight.css';
import { emitTailwindCss } from './emit/tailwind';
import { describeFailures } from './generate/contrast';
import { findContrastFailures, findNonTextFailures } from './generate/theme';
import { defineTheme } from './define-theme';
import { defaultTokenSet } from './tokens/roles';
import { isOklchColor } from './types';
import type { ThemeMode, TokenSet } from './types';

const USAGE = `ds — design token build, lint and diff

USAGE  ds <command> [options]

COMMANDS
  build   Emit stylesheets, tokens.json and DESIGN.md
  design  Emit DESIGN.md only, named after the package it is written beside
  lint    Check every contrast pair in the token set
  diff    Report which emitted artifacts differ from those on disk

OPTIONS
  --out <dir>   Output directory for stylesheets and tokens  (default: dist)
  --root <dir>  Directory DESIGN.md is written to            (default: .)
  --brand <c>   Generate the palette from this brand colour  (design only)
  --check       Exit non-zero if DESIGN.md is stale          (design only)
  --help        Show this message
`;

/** Every artifact `build` emits, keyed by its path relative to the package. */
const FALLBACK_IDENTITY: DesignMdOptions = {
  name: 'design system',
  description:
    'A framework-agnostic token system: one brand colour in, a gamut-mapped OKLCH palette with light and dark roles out.',
};

/**
 * Names the generated DESIGN.md after the package it is written into.
 *
 * `ds build` runs in a consumer's repository as often as in this one, so the
 * identity has to come from that repository rather than being baked in — a
 * consumer who ran this previously got this package's name in their own
 * document. `name` and `description` are read from the `package.json` beside
 * the target directory; either one missing falls back.
 */
export function identityFrom(root: string): DesignMdOptions {
  try {
    const manifest = JSON.parse(
      readFileSync(path.join(root, 'package.json'), 'utf8')
    ) as { name?: unknown; description?: unknown; version?: unknown };
    return {
      name:
        typeof manifest.name === 'string' && manifest.name.length > 0
          ? manifest.name
          : FALLBACK_IDENTITY.name,
      description:
        typeof manifest.description === 'string' &&
        manifest.description.length > 0
          ? manifest.description
          : FALLBACK_IDENTITY.description,
      version:
        typeof manifest.version === 'string' && manifest.version.length > 0
          ? manifest.version
          : undefined,
    };
  } catch {
    return FALLBACK_IDENTITY;
  }
}

export function artifacts(
  set: TokenSet,
  options: { out: string; root: string; identity?: DesignMdOptions }
): Record<string, string> {
  return {
    [path.join(options.out, 'css', 'base.css')]: emitBaseCss(set),
    [path.join(options.out, 'css', 'semantic.css')]: emitSemanticCss(set),
    [path.join(options.out, 'css', 'preflight.css')]: emitPreflightCss(),
    [path.join(options.out, 'css', 'theme.css')]: emitTailwindCss(set),
    [path.join(options.out, 'tokens.json')]: `${JSON.stringify(
      emitDtcgTokens(set),
      null,
      2
    )}\n`,
    [path.join(options.root, 'DESIGN.md')]: emitDesignMd(
      set,
      options.identity ?? identityFrom(options.root)
    ),
  };
}

/**
 * Writes DESIGN.md and nothing else.
 *
 * `build` also emits four stylesheets and a token file, which a consumer who
 * only wants the document does not want in their tree. This is the two-command
 * path for them: add the package as a devDependency, run `ds design`. The
 * identity comes from their own package.json, and `--brand` regenerates the
 * palette from their brand colour first.
 */
function design(options: {
  root: string;
  brand?: string;
  check: boolean;
}): number {
  if (options.brand !== undefined && !isOklchColor(options.brand)) {
    process.stderr.write(
      `--brand must be an oklch() colour, for example 'oklch(0.58 0.13 220)'; got ${options.brand}\n`
    );
    return 1;
  }
  const set =
    options.brand === undefined
      ? defaultTokenSet()
      : defineTheme({ brand: options.brand });
  const file = path.join(options.root, 'DESIGN.md');
  const contents = emitDesignMd(set, identityFrom(options.root));

  if (options.check) {
    let actual: string | undefined;
    try {
      actual = readFileSync(file, 'utf8');
    } catch {
      actual = undefined;
    }
    if (actual !== contents) {
      process.stderr.write(
        `${file} is ${actual === undefined ? 'missing' : 'out of date'} — run ds design\n`
      );
      return 1;
    }
    process.stdout.write(`${file} matches the token set\n`);
    return 0;
  }

  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, contents);
  process.stdout.write(`wrote ${file}\n`);
  return 0;
}

function build(options: { out: string; root: string }): number {
  const written = artifacts(defaultTokenSet(), options);
  for (const [file, content] of Object.entries(written)) {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, content);
    process.stdout.write(`wrote ${file}\n`);
  }
  return 0;
}

function lint(): number {
  const set = defaultTokenSet();
  const failures = (['light', 'dark'] as ThemeMode[]).flatMap((mode) =>
    [
      ...findContrastFailures(set.roles[mode]),
      ...findNonTextFailures(set.roles[mode]),
    ].map((failure) => ({
      ...failure,
      background: `${mode}.${failure.background}`,
      foreground: `${mode}.${failure.foreground}`,
    }))
  );
  if (failures.length > 0) {
    process.stderr.write(`${describeFailures(failures)}\n`);
    return 1;
  }
  process.stdout.write('every contrast pair clears its threshold\n');
  return 0;
}

function diff(options: { out: string; root: string }): number {
  const expected = artifacts(defaultTokenSet(), options);
  const changed: string[] = [];
  for (const [file, content] of Object.entries(expected)) {
    let actual: string | undefined;
    try {
      actual = readFileSync(file, 'utf8');
    } catch {
      actual = undefined;
    }
    if (actual !== content) {
      changed.push(actual === undefined ? `${file} (missing)` : file);
    }
  }
  if (changed.length > 0) {
    process.stderr.write(`out of date:\n  ${changed.join('\n  ')}\n`);
    return 1;
  }
  process.stdout.write('every artifact matches the token set\n');
  return 0;
}

export function run(argv: string[]): number {
  const { values, positionals } = parseArgs({
    args: argv,
    options: {
      out: { type: 'string', default: 'dist' },
      root: { type: 'string', default: '.' },
      brand: { type: 'string' },
      check: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
    allowPositionals: true,
  });

  const command = positionals[0];
  if (values.help || command === undefined) {
    process.stdout.write(USAGE);
    return command === undefined && !values.help ? 1 : 0;
  }

  const options = { out: values.out, root: values.root };
  switch (command) {
    case 'build':
      return build(options);
    case 'design':
      return design({
        root: values.root,
        brand: values.brand,
        check: values.check,
      });
    case 'lint':
      return lint();
    case 'diff':
      return diff(options);
    default:
      process.stderr.write(`unknown command: ${command}\n${USAGE}`);
      return 1;
  }
}

/* c8 ignore start -- entry point, exercised through `run` in tests */
if (
  process.argv[1] &&
  import.meta.url.endsWith(path.basename(process.argv[1]))
) {
  process.exitCode = run(process.argv.slice(2));
}
/* c8 ignore stop */
