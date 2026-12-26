import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { configureApp } from '@dhruv-m-patel/web-app';
import type { Application } from 'express';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

/**
 * Regression guard for a failure that is invisible to the build.
 *
 * Vite resolves vite.config.ts relative to its `root`, which here is
 * src/client, while the config lives at the package root. Without an explicit
 * `configFile`, the dev server starts with no plugins at all — including
 * @tailwindcss/vite — so every utility class vanishes in development while
 * `yarn build` keeps producing correct CSS.
 */
const projectRoot = path.resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../..'
);
const clientRoot = path.join(projectRoot, 'src', 'client');

let app: Application;

beforeAll(async () => {
  app = configureApp({
    appName: 'dev-styles-test',
    mode: 'development',
    clientRoot,
    serverEntry: 'entry-server.tsx',
    templateHtml: 'index.html',
    viteConfig: { configFile: path.join(projectRoot, 'vite.config.ts') },
  });
  await app.locals.ready;
}, 60_000);

afterAll(async () => {
  await app?.locals?.vite?.close?.();
});

describe('development stylesheet', () => {
  it('serves Tailwind utilities, not just theme tokens', async () => {
    const res = await request(app).get('/styles/theme.css').expect(200);

    // Tokens come from the library's own sheet and survive even when the
    // Tailwind plugin is missing, so asserting on them alone proves nothing.
    // The role tier declares `--background`; `--color-background` is mapped
    // from it through `@theme inline`, which by design emits no variable of its
    // own, so asserting on the `--color-` spelling would test Tailwind's
    // internals rather than the sheet loading.
    expect(res.text).toContain('--background');

    // Utilities only exist if @tailwindcss/vite actually ran.
    for (const utility of ['bg-background', 'text-2xl', 'sticky']) {
      expect(res.text).toContain(utility);
    }
  }, 60_000);
});
