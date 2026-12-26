import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  defineTheme,
  emitDesignMd,
  emitSemanticCss,
} from '@dhruv-m-patel/design-system';
const require = createRequire(import.meta.url);
const { name } = require('../package.json');
// One source for the brand list: this generator and the client component that
// switches between them both read it, so a brand cannot exist in the UI
// without a palette and a document, or the reverse.
const { brands } = require('../brands.json');
const root = path.join(import.meta.dirname, '..');

/**
 * Generates one scoped token block and one DESIGN.md per brand.
 *
 * Each brand is a separate `TokenSet`, so each gets its own contrast-gated
 * palette and its own document. The CSS is scoped to `:root[data-brand='<id>']`
 * rather than `:root`, which is what lets all of them sit in one stylesheet and
 * the page choose between them with an attribute — no second bundle, no
 * re-render, and each brand keeps its own light, dark and system-preference
 * behaviour.
 *
 * The first brand also emits the unscoped `:root` block and the global
 * reduced-motion and forced-colors blocks, so an app with no `data-brand`
 * attribute still gets a complete token set.
 */
function generate() {
  const css = brands.flatMap((entry, index) => {
    const set = defineTheme({ brand: entry.brand });
    const blocks = [
      emitSemanticCss(set, {
        selector: `:root[data-brand='${entry.id}']`,
        globals: false,
      }),
    ];
    if (index === 0) {
      blocks.unshift(emitSemanticCss(set));
    }
    return blocks;
  });

  const docs = brands.map((entry) => ({
    file: path.join(root, 'docs', 'design', `${entry.id}.md`),
    contents: emitDesignMd(defineTheme({ brand: entry.brand }), {
      name: `${name} — ${entry.label}`,
      description: entry.description,
    }),
  }));

  return [
    {
      file: path.join(root, 'src', 'client', 'styles', 'brands.css'),
      contents: `${css.join('\n')}\n`,
    },
    ...docs,
  ];
}

const files = generate();

if (process.argv.includes('--check')) {
  const stale = files.filter((entry) => {
    try {
      return readFileSync(entry.file, 'utf8') !== entry.contents;
    } catch {
      return true;
    }
  });
  if (stale.length > 0) {
    for (const entry of stale) {
      process.stderr.write(
        `${path.relative(root, entry.file)} is out of date — run yarn design:build\n`
      );
    }
    process.exit(1);
  }
  process.stdout.write(`${files.length} brand files match the token sets\n`);
} else {
  for (const entry of files) {
    mkdirSync(path.dirname(entry.file), { recursive: true });
    writeFileSync(entry.file, entry.contents);
    process.stdout.write(`wrote ${path.relative(root, entry.file)}\n`);
  }
}
