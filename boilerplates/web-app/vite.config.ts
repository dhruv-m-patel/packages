import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getViteConfig } from '@dhruv-m-patel/web-app';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, mergeConfig, type Plugin } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
/** Vite's root: the browser half of the app lives here, and dev serves from it. */
const clientRoot = path.join(projectRoot, 'src', 'client');
/** Build output. Deliberately OUTSIDE src/ — production never reads src/. */
const outDir = path.join(projectRoot, 'dist');

/**
 * Two builds come out of this one config, both rooted at src/client (so module
 * paths resolve the same way they do in dev) but both writing to <root>/dist:
 *
 *   dist/client/index.html          <- template, with hashed asset tags
 *   dist/server/entry-server.js
 *
 * src/ holds source only. Production reads dist/ and never src/.
 *
 * Vite 6 passes `isSsrBuild`, so each half is explicit rather than relying on
 * CLI flags silently overriding config keys.
 */
/**
 * Vite injects asset tags into index.html but does not minify it, so the
 * template ships with its source indentation and comments. Strip both — while
 * preserving the two SSR placeholders, which `configureApp` substitutes at
 * request time and which must survive the build.
 */
function minifyHtmlShell(): Plugin {
  return {
    name: 'minify-html-shell',
    enforce: 'post',
    transformIndexHtml(html) {
      return html
        .replace(/<!--(?!app-head-->|app-html-->)[\s\S]*?-->/g, '')
        .replace(/>\s+</g, '><')
        .trim();
    },
  };
}

export default defineConfig(({ isSsrBuild }) => {
  if (isSsrBuild) {
    return {
      root: clientRoot,
      appType: 'custom',
      plugins: [react(), tailwindcss()],
      build: {
        // Vite leaves SSR bundles unminified by default. This one is imported
        // on every cold start of the production server, so minify it too.
        minify: true,
        outDir: path.join(outDir, 'server'),
        // outDir sits outside Vite's root, so this must be explicit.
        emptyOutDir: true,
      },
    };
  }

  // `getViteConfig` points rollup at the client ENTRY, which makes Vite skip
  // index.html entirely -- so dist/client/index.html is never emitted and the
  // production branch of `configureApp` (which reads exactly that file) 500s
  // with ENOENT. Overriding the input to index.html restores the standard Vite
  // SSR layout: the HTML is processed, hashed asset tags are injected, and the
  // file lands where configureApp expects it.
  return mergeConfig(getViteConfig({ clientRoot }), {
    plugins: [tailwindcss(), minifyHtmlShell()],
    build: {
      // getViteConfig turns these on; nothing here reads them, and
      // express.static would serve dist/client/.vite/* publicly.
      manifest: false,
      ssrManifest: false,
      outDir: path.join(outDir, 'client'),
      // outDir sits outside Vite's root, so this must be explicit.
      emptyOutDir: true,
      rollupOptions: {
        input: path.join(clientRoot, 'index.html'),
      },
    },
  });
});
