import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { configureApp, runApp } from '@dhruv-m-patel/web-app';
import { createApiApp } from './api/index.js';

/** Package root: this file lives at <root>/src/server/index.ts. */
const projectRoot = path.resolve(
  fileURLToPath(new URL('.', import.meta.url)),
  '../..'
);

/**
 * Vite's project root, and the directory `configureApp` resolves everything
 * from: index.html, the SSR entry, and in production dist/client + dist/server.
 * Keeping it at src/client means the browser half of the app is self-contained.
 */
const clientRoot = path.join(projectRoot, 'src', 'client');

const mode =
  process.env.NODE_ENV === 'development' ? 'development' : 'production';
const port = Number(process.env.PORT ?? 3000);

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
