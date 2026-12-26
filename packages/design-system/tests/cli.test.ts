import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { artifacts, identityFrom, run } from '../src/cli';
import { emitDesignMd } from '../src/emit/designmd';
import { defaultTokenSet } from '../src/tokens/roles';

const set = defaultTokenSet();

describe('artifacts', () => {
  it('names every emitted file', () => {
    expect(Object.keys(artifacts(set, { out: 'dist', root: '.' }))).toEqual([
      'dist/css/base.css',
      'dist/css/semantic.css',
      'dist/css/preflight.css',
      'dist/css/theme.css',
      'dist/tokens.json',
      'DESIGN.md',
    ]);
  });

  it('emits parseable JSON for tokens.json', () => {
    const json = artifacts(set, { out: 'dist', root: '.' })['dist/tokens.json'];
    expect(() => JSON.parse(json)).not.toThrow();
    expect(json.endsWith('\n')).toBe(true);
  });
});

describe('run', () => {
  let dir: string;
  let stdout: string[];
  let stderr: string[];

  beforeEach(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'ds-cli-'));
    stdout = [];
    stderr = [];
    vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      stdout.push(String(chunk));
      return true;
    });
    vi.spyOn(process.stderr, 'write').mockImplementation((chunk) => {
      stderr.push(String(chunk));
      return true;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(dir, { recursive: true, force: true });
  });

  it('prints usage and fails with no command', () => {
    expect(run([])).toBe(1);
    expect(stdout.join('')).toContain('USAGE  ds <command>');
  });

  it('prints usage and succeeds with --help', () => {
    expect(run(['--help'])).toBe(0);
    expect(stdout.join('')).toContain('build   Emit stylesheets');
  });

  it('rejects an unknown command', () => {
    expect(run(['frobnicate'])).toBe(1);
    expect(stderr.join('')).toContain('unknown command: frobnicate');
  });

  it('builds every artifact', () => {
    expect(run(['build', '--out', path.join(dir, 'out'), '--root', dir])).toBe(
      0
    );
    expect(
      readFileSync(path.join(dir, 'out', 'css', 'semantic.css'), 'utf8')
    ).toContain(":root[data-theme='dark']");
    expect(readFileSync(path.join(dir, 'DESIGN.md'), 'utf8')).toContain(
      'version: alpha'
    );
    expect(stdout.join('')).toContain('wrote');
  });

  it('lints the default token set clean', () => {
    expect(run(['lint'])).toBe(0);
    expect(stdout.join('')).toContain('every contrast pair clears');
  });

  it('reports a missing artifact as out of date', () => {
    expect(run(['diff', '--out', path.join(dir, 'out'), '--root', dir])).toBe(
      1
    );
    expect(stderr.join('')).toContain('(missing)');
  });

  it('reports a stale artifact as out of date', () => {
    run(['build', '--out', path.join(dir, 'out'), '--root', dir]);
    writeFileSync(path.join(dir, 'out', 'tokens.json'), '{}\n');
    expect(run(['diff', '--out', path.join(dir, 'out'), '--root', dir])).toBe(
      1
    );
    expect(stderr.join('')).toContain('tokens.json');
  });

  it('reports a fresh build as current', () => {
    run(['build', '--out', path.join(dir, 'out'), '--root', dir]);
    expect(run(['diff', '--out', path.join(dir, 'out'), '--root', dir])).toBe(
      0
    );
    expect(stdout.join('')).toContain('matches the token set');
  });
});

describe('emitDesignMd', () => {
  const doc = emitDesignMd(set, {
    name: 'Test System',
    description: 'A description: with a colon, which YAML would mis-parse.',
  });

  it('quotes front-matter scalars so a colon stays literal', () => {
    expect(doc).toContain(
      "description: 'A description: with a colon, which YAML would mis-parse.'"
    );
    expect(doc).toContain("name: 'Test System'");
  });

  it('emits light and dark as token groups', () => {
    expect(doc).toContain('colors:\n  light:\n');
    expect(doc).toContain('  dark:\n');
    expect(doc).toContain(`    primary: '${set.roles.light.primary}'`);
    expect(doc).toContain(`    primary: '${set.roles.dark.primary}'`);
  });

  it('keeps colours in OKLCH', () => {
    const values = [...doc.matchAll(/: '(oklch\([^']+\))'/g)].map((m) => m[1]);
    expect(values.length).toBeGreaterThan(40);
    expect(doc).not.toMatch(/: '#[0-9a-f]{6}'/i);
  });

  it('declares the omitted sections with reasons', () => {
    for (const section of ['typography', 'spacing', 'components']) {
      expect(doc).toContain(`- section: ${section}`);
    }
    expect(doc).toContain('reason:');
  });

  it('follows the required section order', () => {
    const order = [...doc.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    expect(order).toEqual([
      'Overview',
      'Colors',
      'Shapes',
      'Motion & Micro-interaction',
      'Voice & Content Strategy',
      "Do's and Don'ts",
    ]);
  });

  it('double-quotes a scalar carrying an apostrophe, as prettier would', () => {
    const quoted = emitDesignMd(set, {
      name: "A 'quoted' name",
      description: 'plain',
    });
    expect(quoted).toContain('name: "A \'quoted\' name"');
  });

  it('falls back to doubling when both quote kinds appear', () => {
    const quoted = emitDesignMd(set, {
      name: 'A \'quoted\' "name"',
      description: 'plain',
    });
    expect(quoted).toContain("name: 'A ''quoted'' \"name\"'");
  });
});

describe('identityFrom', () => {
  const root = path.join(tmpdir(), `ds-identity-${process.pid}`);

  beforeEach(() => {
    mkdirSync(root, { recursive: true });
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  function manifest(contents: unknown) {
    writeFileSync(
      path.join(root, 'package.json'),
      JSON.stringify(contents),
      'utf8'
    );
  }

  it('names the document after the package it is written into', () => {
    manifest({ name: '@acme/storefront', description: 'The shop' });
    expect(identityFrom(root)).toEqual({
      name: '@acme/storefront',
      description: 'The shop',
    });
  });

  it('falls back when there is no package.json', () => {
    expect(identityFrom(path.join(root, 'absent'))).toEqual({
      name: 'design system',
      description: expect.stringContaining('framework-agnostic'),
    });
  });

  it('falls back on a manifest with no name or description', () => {
    manifest({ version: '1.0.0' });
    expect(identityFrom(root).name).toBe('design system');
  });

  it('falls back on an empty name', () => {
    manifest({ name: '', description: 'kept' });
    const identity = identityFrom(root);
    expect(identity.name).toBe('design system');
    expect(identity.description).toBe('kept');
  });

  it('falls back on a non-string name', () => {
    manifest({ name: 42 });
    expect(identityFrom(root).name).toBe('design system');
  });

  it('falls back on malformed JSON', () => {
    writeFileSync(path.join(root, 'package.json'), '{ not json', 'utf8');
    expect(identityFrom(root).name).toBe('design system');
  });

  it('is what artifacts() uses for DESIGN.md', () => {
    manifest({ name: '@acme/storefront', description: 'The shop' });
    const design = artifacts(defaultTokenSet(), { out: 'dist', root })[
      path.join(root, 'DESIGN.md')
    ];
    expect(design).toContain("name: '@acme/storefront'");
  });

  it('accepts an explicit identity over the manifest', () => {
    manifest({ name: '@acme/storefront', description: 'The shop' });
    const design = artifacts(defaultTokenSet(), {
      out: 'dist',
      root,
      identity: { name: 'explicit', description: 'given' },
    })[path.join(root, 'DESIGN.md')];
    expect(design).toContain("name: 'explicit'");
  });
});
