import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: path.resolve(__dirname, 'src/index.ts'),
        cli: path.resolve(__dirname, 'src/cli.ts'),
        node: path.resolve(__dirname, 'src/node.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: ['culori', 'node:fs', 'node:path', 'node:url', 'node:util'],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
    outDir: 'dist',
    sourcemap: true,
  },
});
