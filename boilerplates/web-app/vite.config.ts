import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getViteConfig } from '@dhruv-m-patel/web-app';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, mergeConfig } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
/** Must match `clientRoot` in src/server/index.ts. */
const clientRoot = path.join(projectRoot, 'src', 'client');

/**
 * Two builds come out of this one config, both rooted at src/client so that the
 * output layout matches what `configureApp` looks for in production:
 *
 *   src/client/dist/client/index.html   <- template, with hashed asset tags
 *   src/client/dist/server/entry-server.js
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
      // Vite leaves SSR bundles unminified by default. This one is imported on
      // every cold start of the production server, so minify it too.
      build: { minify: true },
    };
  }

  // `getViteConfig` points rollup at the client ENTRY, which makes Vite skip
  // index.html entirely -- so dist/client/index.html is never emitted and the
  // production branch of `configureApp` (which reads exactly that file) 500s
  // with ENOENT. Overriding the input to index.html restores the standard Vite
  // SSR layout: the HTML is processed, hashed asset tags are injected, and the
  // file lands where configureApp expects it.
  return mergeConfig(getViteConfig({ clientRoot }), {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        input: path.join(clientRoot, 'index.html'),
      },
    },
  });
});
