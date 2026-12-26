import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  defineTheme,
  emitDesignMd,
  emitSemanticCss,
} from '@dhruv-m-patel/design-system';
const require = createRequire(import.meta.url);
const { name, description, version } = require('../package.json');
// One source for the brand list: this generator and the client component that
// switches between them both read it, so a brand cannot exist in the UI
// without a palette and a document, or the reverse.
const { brands } = require('../brands.json');
const root = path.join(import.meta.dirname, '..');

/** package.json descriptions carry no full stop; this document needs two sentences. */
const sentence = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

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

  // Sections an application leaves out, in an application's own words. The
  // emitter's defaults explain what "the package" ships, which reads as
  // nonsense in an app's document.
  const omitted = [
    {
      section: 'typography',
      reason:
        'This app uses the one font family the design system ships and sets its own sizes with Tailwind.',
    },
    {
      section: 'spacing',
      reason: "Spacing comes from Tailwind's own scale, not from app tokens.",
    },
    {
      section: 'components',
      reason:
        'Components come from @dhruv-m-patel/react-components and carry no app-level token tier.',
    },
  ];

  const [entryBrand, ...otherBrands] = brands;

  // The entry document describes the palette :root serves — the default brand —
  // and points at the others. Generating a separate document for the default
  // brand too would be the same palette written twice.
  const docs = [
    {
      file: path.join(root, 'DESIGN.md'),
      contents: emitDesignMd(defineTheme({ brand: entryBrand.brand }), {
        name,
        version,
        description: `${sentence(description)} Ships ${brands.length} brand palettes, switchable at runtime; this document describes the default.`,
        omitted,
        related: otherBrands.map((entry) => ({
          label: `${entry.label} — ${entry.description}`,
          path: `docs/design/${entry.id}.md`,
        })),
      }),
    },
    ...otherBrands.map((entry) => ({
      file: path.join(root, 'docs', 'design', `${entry.id}.md`),
      contents: emitDesignMd(defineTheme({ brand: entry.brand }), {
        name: `${name} — ${entry.label}`,
        version,
        description: entry.description,
        omitted,
        related: [
          {
            label: 'Default — the palette :root serves',
            path: '../../DESIGN.md',
          },
          ...brands
            .filter(
              (other) => other.id !== entry.id && other.id !== entryBrand.id
            )
            .map((other) => ({
              label: `${other.label} — ${other.description}`,
              path: `./${other.id}.md`,
            })),
        ],
      }),
    })),
  ];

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
