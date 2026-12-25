import type { Preview } from '@storybook/html';
import '../dist/css/base.css';
import '../dist/css/semantic.css';
import '../dist/css/preflight.css';

const preview: Preview = {
  parameters: {
    controls: { matchers: { color: /(background|color)$/i } },
    a11y: { test: 'error' },
  },
  globalTypes: {
    theme: {
      description: 'Sets data-theme on the document element',
      defaultValue: 'light',
      toolbar: {
        title: 'Theme',
        icon: 'circlehollow',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
  },
  decorators: [
    (story, context) => {
      document.documentElement.setAttribute(
        'data-theme',
        context.globals.theme
      );
      return story();
    },
  ],
};

export default preview;
