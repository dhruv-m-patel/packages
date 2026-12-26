import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { defaultTokenSet, emitDesignMd } from '@dhruv-m-patel/design-system';

const { name, description, version } = createRequire(import.meta.url)(
  '../package.json'
);

/**
 * Generates this package's DESIGN.md from the same `TokenSet` the stylesheet is
 * built from, through the same emitter the core uses.
 *
 * Generated rather than written by hand for one reason: this package ships the
 * role values in its own stylesheet, so a hand-kept document would be a second
 * copy of the palette and would drift the first time a token moved. `--check`
 * compares the file on disk against freshly generated output and exits 1 on any
 * difference, which is what keeps it honest in CI.
 */
const target = path.join(import.meta.dirname, '..', 'DESIGN.md');
// Named after the package it is written into, the same way `ds build` names a
// consumer's document: the package name is what identifies the document, and a
// second copy of that string in a config file is a thing to forget.
const generated = emitDesignMd(defaultTokenSet(), {
  name,
  description,
  version,
});

if (process.argv.includes('--check')) {
  let actual;
  try {
    actual = readFileSync(target, 'utf8');
  } catch {
    actual = undefined;
  }
  if (actual !== generated) {
    process.stderr.write(
      `DESIGN.md is ${actual === undefined ? 'missing' : 'out of date'} — run the build\n`
    );
    process.exit(1);
  }
  process.stdout.write('DESIGN.md matches the token set\n');
} else {
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, generated);
  process.stdout.write(`wrote ${path.relative(process.cwd(), target)}\n`);
}
