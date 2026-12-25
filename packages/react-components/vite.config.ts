import { createRequire } from 'node:module';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

import { defineConfig } from 'vite';

const manifest = createRequire(import.meta.url)('./package.json') as {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};
const externalPackages = [
  ...Object.keys(manifest.dependencies ?? {}),
  ...Object.keys(manifest.peerDependencies ?? {}),
];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@ui': path.resolve(__dirname, './src'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      // Derived from the manifest rather than listed by hand. A hand-kept
      // array is what let 18 packages get vendored into dist/node_modules: a
      // dependency added later is external only if someone remembers to add it
      // here. Beyond the 4.7M that cost, a bundled Radix means an app using
      // Radix itself loads two copies, and Radix context does not cross
      // duplicate module instances.
      external: (id) =>
        externalPackages.some(
          (name) => id === name || id.startsWith(`${name}/`)
        ),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
    outDir: 'dist',
    sourcemap: true,
    cssCodeSplit: false,
  },
});
