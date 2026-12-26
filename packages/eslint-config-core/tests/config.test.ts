import { ESLint, Linter } from 'eslint';
import { describe, expect, it } from 'vitest';
import config from '../index.js';

const flatConfig = config as Linter.Config[];

describe('eslint-config-core', () => {
  it('exports a flat config array', () => {
    expect(Array.isArray(flatConfig)).toBe(true);
    expect(flatConfig.length).toBeGreaterThan(0);
    for (const entry of flatConfig) {
      expect(typeof entry).toBe('object');
      expect(entry).not.toBeNull();
    }
  });

  it('ignores build output, so a consumer does not lint dist', () => {
    const ignores = flatConfig.flatMap((entry) => entry.ignores ?? []);
    for (const pattern of ['**/node_modules/**', '**/dist/**', '**/build/**']) {
      expect(ignores, pattern).toContain(pattern);
    }
  });

  it('loads under ESLint 9 and resolves every referenced rule', async () => {
    // lintText fails loudly on an unknown rule or a malformed entry, so a clean
    // run is the proof that every rule name in the config actually exists.
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfig,
    });
    const [result] = await eslint.lintText('export const answer = 42;\n', {
      filePath: 'sample.ts',
    });
    expect(result.messages.filter((m) => m.fatal)).toEqual([]);
    expect(result.errorCount).toBe(0);
  });

  it('applies its TypeScript rules to a .ts file', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfig,
    });
    const [result] = await eslint.lintText('const unused = 1;\n', {
      filePath: 'sample.ts',
    });
    const names = result.messages.map((m) => m.ruleId);
    expect(names).toContain('@typescript-eslint/no-unused-vars');
  });

  it('leaves an underscore-prefixed binding alone', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfig,
    });
    const [result] = await eslint.lintText('const _unused = 1;\n', {
      filePath: 'sample.ts',
    });
    expect(result.messages.map((m) => m.ruleId)).not.toContain(
      '@typescript-eslint/no-unused-vars'
    );
  });

  it('defers formatting to prettier by disabling stylistic rules', async () => {
    const eslint = new ESLint({
      overrideConfigFile: true,
      overrideConfig: flatConfig,
    });
    const [result] = await eslint.lintText(
      "const value = 'single';\nconst other    =   2;\n",
      { filePath: 'sample.ts' }
    );
    const stylistic = result.messages.filter((m) =>
      ['quotes', 'semi', 'indent', 'no-multi-spaces'].includes(m.ruleId ?? '')
    );
    expect(stylistic).toEqual([]);
  });
});
