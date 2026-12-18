import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { configureApp, runApp } from '@dhruv-m-patel/web-app';
import { createApiApp } from './api/index.js';

/** Package root: this file lives at <root>/src/server/index.ts. */
const projectRoot = path.resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../..'
);

/** Source of the browser half. Vite's root in development. */
const clientSrc = path.join(projectRoot, 'src', 'client');

const mode =
  process.env.NODE_ENV === 'development' ? 'development' : 'production';
const port = Number(process.env.PORT ?? 3000);

const clientDist = path.join(projectRoot, 'dist', 'client');
const serverBundle = path.join(
  projectRoot,
  'dist',
  'server',
  'entry-server.js'
);

/**
 * `configureApp` resolves everything from `clientRoot`, but needs different
 * roots per mode:
 *   development — Vite's root, so it transforms source straight from src/client
 *   production  — the package root, so it reads dist/client and dist/server
 * Production therefore never touches src/.
 */
const clientRoot = mode === 'development' ? clientSrc : projectRoot;

/**
 * Production serves only built output. Fail fast with an actionable message
 * rather than letting `configureApp` surface a bare ENOENT on the first
 * request.
 */
if (mode === 'production') {
  const missing = [path.join(clientDist, 'index.html'), serverBundle].filter(
    (f) => !existsSync(f)
  );

  if (missing.length > 0) {
    console.error('Cannot start: the production build is missing.\n');
    for (const f of missing) {
      console.error(`  not found: ${path.relative(projectRoot, f)}`);
    }
    console.error('\nRun `yarn build` first, or `yarn dev` for development.');
    process.exit(1);
  }
}

/**
 * The SSR server, built with @dhruv-m-patel/web-app.
 *
 * `configureApp` already wires cors, compression, cookie-parser, body parsers,
 * morgan, request tracing, /health and the terminal error handler. The `setup`
 * hook runs BEFORE the SSR catch-all is installed, which is why mounting the
 * API there works: /api/* matches first, everything else reaches React.
 */
const app = configureApp({
  appName: 'web-app-boilerplate',
  mode,
  clientRoot,
  serverEntry: 'entry-server.tsx',
  templateHtml: 'index.html',
  sessionSecret: process.env.SESSION_SECRET,
  /**
   * Vite resolves vite.config.ts relative to its `root`, which is src/client.
   * The config lives at the package root, so without this the dev server starts
   * with NO plugins -- including @tailwindcss/vite -- and every utility class
   * silently disappears while the production build stays correct.
   */
  viteConfig: { configFile: path.join(projectRoot, 'vite.config.ts') },
  setup: (ssrApp) => {
    if (mode === 'production') {
      /**
       * Assets are content-hashed by Vite, so their URLs change whenever the
       * bytes do and they can be cached permanently. Registered here because
       * `setup` runs before configureApp's own express.static, which serves
       * dist/client with no caching headers at all.
       */
      ssrApp.use(
        '/assets',
        express.static(path.join(clientDist, 'assets'), {
          immutable: true,
          maxAge: '1y',
          index: false,
        })
      );
    }
    ssrApp.use(createApiApp(projectRoot));
  },
});

runApp(app, {
  appName: 'web-app-boilerplate',
  port,
  callback: () => {
    const base = `http://localhost:${port}`;
    console.log(`  mode:    ${mode}`);
    console.log(`  page:    ${base}/`);
    console.log(`  api:     ${base}/api/widgets`);
    console.log(`  docs:    ${base}/api/docs`);
    console.log(`  health:  ${base}/health`);
  },
});
