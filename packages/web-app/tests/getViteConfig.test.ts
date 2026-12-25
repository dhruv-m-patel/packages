import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getViteConfig } from '../src/getViteConfig.js';

describe('getViteConfig', () => {
  it('defaults the root to the working directory', () => {
    const config = getViteConfig();
    expect(config.root).toBe(process.cwd());
  });

  it('builds the client half into <outDir>/client', () => {
    const config = getViteConfig({ outDir: 'build' });
    expect(config.build?.outDir).toBe(path.join('build', 'client'));
  });

  it('resolves the client entry against the client root', () => {
    const config = getViteConfig({
      clientRoot: '/srv/app',
      clientEntry: 'src/main.tsx',
    });
    expect(config.build?.rollupOptions?.input).toBe(
      path.resolve('/srv/app', 'src/main.tsx')
    );
  });

  it('defaults the client entry', () => {
    const config = getViteConfig({ clientRoot: '/srv/app' });
    expect(config.build?.rollupOptions?.input).toBe(
      path.resolve('/srv/app', 'src/entry-client.tsx')
    );
  });

  it('marks the app type custom, because the server owns the HTML', () => {
    expect(getViteConfig().appType).toBe('custom');
  });

  it('emits both manifests and clears the output directory', () => {
    const config = getViteConfig();
    expect(config.build?.manifest).toBe(true);
    expect(config.build?.ssrManifest).toBe(true);
    expect(config.build?.emptyOutDir).toBe(true);
  });

  it('includes exactly one plugin entry', () => {
    expect(getViteConfig().plugins).toHaveLength(1);
  });
});
