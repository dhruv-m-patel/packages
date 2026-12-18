import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getViteConfig } from '@dhruv-m-patel/web-app';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, mergeConfig } from 'vite';

const clientRoot = fileURLToPath(new URL('.', import.meta.url));

/**
 * Two builds come out of this one config:
 *
 *  - client (`vite build`)  -> dist/client, driven by `getViteConfig` from
 *    `@dhruv-m-patel/web-app` so the entry paths and manifest settings match
 *    what that package's `configureApp` expects to find in production.
 *  - server (`vite build --ssr src/entry-server.tsx --outDir dist/server`)
 *    -> dist/server/entry-server.js, which `configureApp` imports directly.
 *
 * Vite 6 passes `isSsrBuild`, so each half is explicit rather than relying on
 * CLI flags silently overriding config keys.
 */
export default defineConfig(({ isSsrBuild }) => {
  if (isSsrBuild) {
    return {
      root: clientRoot,
      appType: 'custom',
      plugins: [react(), tailwindcss()],
    };
  }

  // `getViteConfig` points rollup at the client ENTRY, which makes Vite skip
  // index.html entirely -- so dist/client/index.html is never emitted and the
  // production branch of `configureApp` (which reads exactly that file) 500s
  // with ENOENT. Overriding the input to index.html restores the standard Vite
  // SSR layout: the HTML is processed, hashed asset tags are injected, and the
  // file lands in dist/client where configureApp expects it.
  return mergeConfig(getViteConfig({ clientRoot }), {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        input: path.resolve(clientRoot, 'index.html'),
      },
    },
  });
});
