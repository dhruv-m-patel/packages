import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Drops comment lines so these assertions read code, not the prose describing
 * it. Line-based on purpose: a block-comment regex would eat the glob string's
 * own comment-looking slash-star-star-slash sequence.
 */
function code(source: string): string {
  return source
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\/?\*)/.test(line))
    .join('\n');
}

const storiesDir = path.join(import.meta.dirname, '..', 'src', 'stories');
const storyFiles = readdirSync(storiesDir).filter((f) =>
  f.endsWith('.stories.ts')
);
const read = (file: string) =>
  readFileSync(path.join(storiesDir, file), 'utf8');

describe('storybook configuration', () => {
  const main = code(
    readFileSync(
      path.join(import.meta.dirname, '..', '.storybook', 'main.ts'),
      'utf8'
    )
  );

  it('runs on the html-vite framework, never react (D12, SC12)', () => {
    expect(main).toContain("name: '@storybook/html-vite'");
    expect(main).not.toMatch(/react/i);
  });

  it('globs .ts stories only, so eslint-config-core stays correct', () => {
    expect(main).toContain("stories: ['../src/**/*.stories.ts']");
    expect(main).not.toContain('tsx');
  });

  it('enables the accessibility addon', () => {
    expect(main).toContain("'@storybook/addon-a11y'");
  });

  it('found story files to check', () => {
    expect(storyFiles.length).toBeGreaterThan(0);
  });
});

describe('tokens-only story — SC1 made executable', () => {
  const source = read('tokens-only.stories.ts');

  it('imports exactly one stylesheet, and it is semantic.css', () => {
    const cssImports = [
      ...source.matchAll(/^import .*?'([^']+\.css[^']*)';$/gm),
    ].map((m) => m[1]);
    expect(cssImports).toEqual(['../../dist/css/semantic.css?raw']);
  });

  it('pulls in no Tailwind anywhere in its graph', () => {
    // The rendered page says "No Tailwind" in its heading, so assert on what
    // the module actually pulls in rather than on the word appearing at all.
    const imports = [...code(source).matchAll(/^import\s.*?'([^']+)';$/gm)].map(
      (m) => m[1]
    );
    expect(imports.filter((spec) => /tailwind/i.test(spec))).toEqual([]);
    expect(code(source)).not.toMatch(/@import\s+['"]tailwindcss/);
    expect(code(source)).not.toMatch(/\brequire\(['"][^'"]*tailwind/i);
  });

  it('isolates the page in an iframe so the preview cannot leak in', () => {
    expect(source).toContain("iframe.setAttribute('srcdoc'");
  });

  it('renders both mode states — :root default and the dark attribute', () => {
    expect(source).toContain('data-theme="dark"');
    expect(source).toContain('export const Light');
    expect(source).toContain('export const Dark');
  });

  it('styles itself from role tokens, not literal colours', () => {
    const body = source.slice(source.indexOf('function page'));
    expect(body).toMatch(/var\(--background\)/);
    expect(body).toMatch(/var\(--ring\)/);
    expect(body).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});

describe('foundation stories', () => {
  it('use no framework import', () => {
    for (const file of storyFiles) {
      expect(read(file), file).not.toMatch(/from 'react/);
    }
  });

  it('read their values from the token set, not from hardcoded hex', () => {
    for (const file of storyFiles) {
      expect(read(file), file).not.toMatch(/#[0-9a-f]{6}\b/i);
    }
  });
});
