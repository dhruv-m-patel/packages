import { ESLint, Linter } from 'eslint';
import { describe, expect, it } from 'vitest';
import core from '@dhruv-m-patel/eslint-config-core';
import config from '../index.js';

const flatConfig = config as Linter.Config[];

describe('eslint-config-web', () => {
  it('exports a flat config array', () => {
    expect(Array.isArray(flatConfig)).toBe(true);
    expect(flatConfig.length).toBeGreaterThan(0);
  });

  it('extends the core config rather than replacing it', () => {
    expect(flatConfig.length).toBeGreaterThanOrEqual(
      (core as Linter.Config[]).length
    );
  });

  it('loads under ESLint 9 and resolves every referenced rule', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfig,
    });
    const [result] = await eslint.lintText('export const answer = 42;\n', {
      filePath: 'sample.tsx',
    });
    expect(result.messages.filter((m) => m.fatal)).toEqual([]);
    expect(result.errorCount).toBe(0);
  });

  it('registers the react, hooks and a11y plugins', () => {
    const plugins = Object.keys(
      Object.assign({}, ...flatConfig.map((entry) => entry.plugins ?? {}))
    );
    for (const plugin of ['react', 'react-hooks', 'jsx-a11y']) {
      expect(plugins, plugin).toContain(plugin);
    }
  });

  it('knows browser globals, so window is not an undefined variable', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: [
        ...flatConfig,
        { rules: { 'no-undef': 'error' } },
      ] as Linter.Config[],
    });
    const [result] = await eslint.lintText('window.scrollTo(0, 0);\n', {
      filePath: 'sample.tsx',
    });
    expect(result.messages.map((m) => m.ruleId)).not.toContain('no-undef');
  });

  it('flags a hook called conditionally', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfig,
    });
    const [result] = await eslint.lintText(
      'import { useState } from "react";\nexport function C({ on }: { on: boolean }) {\n  if (on) { const [v] = useState(0); return v; }\n  return null;\n}\n',
      { filePath: 'sample.tsx' }
    );
    expect(result.messages.map((m) => m.ruleId)).toContain(
      'react-hooks/rules-of-hooks'
    );
  });

  it('flags inaccessible markup', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfig,
    });
    const [result] = await eslint.lintText(
      'export const Img = () => <img src="a.png" />;\n',
      { filePath: 'sample.tsx' }
    );
    expect(result.messages.map((m) => m.ruleId)).toContain('jsx-a11y/alt-text');
  });
});
