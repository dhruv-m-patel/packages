import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { buildStylesheet, packageRoot } from './compile-styles.mjs';

const target = path.join(packageRoot, 'dist', 'styles', 'theme.css');
mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, buildStylesheet());
process.stdout.write(`wrote ${path.relative(process.cwd(), target)}\n`);
