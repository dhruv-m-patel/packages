import type { Preview } from '@storybook/react';
import '@dhruv-m-patel/design-system/css/base.css';
import '@dhruv-m-patel/design-system/css/semantic.css';
import '@dhruv-m-patel/design-system/css/preflight.css';

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i } },
    a11y: { test: 'error' },
  },
};

export default preview;
