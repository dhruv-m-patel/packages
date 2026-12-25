import type { StorybookConfig } from '@storybook/html-vite';

/**
 * Framework-agnostic Storybook (D12, SC12). No React, no `@vitejs/plugin-react`
 * and no Tailwind — the foundation stories must prove the tokens render from
 * plain CSS alone, so pulling either in would defeat what they verify.
 *
 * Stories are `.ts` only. `.tsx` would need `eslint-config-web`, and this
 * package deliberately uses `eslint-config-core`.
 */
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-a11y'],
  framework: {
    name: '@storybook/html-vite',
    options: {},
  },
};

export default config;
