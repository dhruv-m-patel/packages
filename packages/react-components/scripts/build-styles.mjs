import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Inlines the design-system stylesheets into the shipped theme.
 *
 * `src/styles/theme.css` imports them by package specifier, which Vite resolves
 * in dev and in Storybook. A bare specifier is not valid CSS, though, so a
 * consumer loading `dist/styles/theme.css` through a plain `<link>` would get
 * four dead imports. Resolving them here keeps one source file and ships a
 * stylesheet that stands on its own.
 */
const require = createRequire(import.meta.url);
const source = path.join(
  import.meta.dirname,
  '..',
  'src',
  'styles',
  'theme.css'
);
const target = path.join(
  import.meta.dirname,
  '..',
  'dist',
  'styles',
  'theme.css'
);

const IMPORT = /^@import\s+'([^']+)';$/gm;

const inlined = readFileSync(source, 'utf8').replace(
  IMPORT,
  (line, specifier) => {
    const resolved = require.resolve(specifier);
    return `/* inlined from ${specifier} */\n${readFileSync(resolved, 'utf8').trim()}`;
  }
);

if (IMPORT.test(inlined)) {
  throw new Error('an @import survived inlining');
}

mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, inlined);
process.stdout.write(`wrote ${path.relative(process.cwd(), target)}\n`);
