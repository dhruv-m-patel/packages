import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildStylesheet, packageRoot } from './compile-styles.mjs';

const target = path.join(packageRoot, 'dist', 'styles', 'theme.css');
const { css, candidates } = await buildStylesheet();

mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, css);
process.stdout.write(
  `wrote ${path.relative(process.cwd(), target)} (${candidates.length} candidates scanned)\n`
);
