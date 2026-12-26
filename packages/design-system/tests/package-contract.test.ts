import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const manifest: {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  exports?: Record<string, unknown>;
} = JSON.parse(
  readFileSync(
    fileURLToPath(new URL('../package.json', import.meta.url)),
    'utf8'
  )
);

describe('package contract', () => {
  it('declares no peer dependencies', () => {
    expect(manifest.peerDependencies).toBeUndefined();
  });

  it('does not depend on react or tailwindcss', () => {
    const deps = { ...manifest.dependencies, ...manifest.peerDependencies };
    expect(deps.react).toBeUndefined();
    expect(deps['react-dom']).toBeUndefined();
    expect(deps.tailwindcss).toBeUndefined();
  });

  it('exposes the css and token entry points', () => {
    expect(Object.keys(manifest.exports ?? {})).toEqual([
      '.',
      './node',
      './css/base.css',
      './css/semantic.css',
      './css/preflight.css',
      './css/theme.css',
      './tokens.json',
    ]);
  });
});
