import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Inlines the core's stylesheets into the one this package ships.
 *
 * `src/styles/theme.css` imports them by package specifier, which a bundler
 * resolves — but a bare specifier is not valid CSS, so a consumer loading the
 * shipped file through a plain `<link>` would get three dead imports. Shared
 * with the test that guards it, so the test never needs `dist/` to exist.
 */
const require = createRequire(import.meta.url);

export const packageRoot = path.join(import.meta.dirname, '..');

const IMPORT = /^@import\s+'([^']+)';$/gm;

export function buildStylesheet() {
  const source = path.join(packageRoot, 'src', 'styles', 'theme.css');
  const css = readFileSync(source, 'utf8').replace(
    IMPORT,
    (_line, specifier) =>
      `/* inlined from ${specifier} */\n${readFileSync(
        require.resolve(specifier),
        'utf8'
      ).trim()}`
  );
  if (new RegExp(IMPORT.source, 'm').test(css)) {
    throw new Error('an @import survived inlining');
  }
  return `${css.trim()}\n`;
}
