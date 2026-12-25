import type { Meta, StoryObj } from '@storybook/html';
import semanticCss from '../../dist/css/semantic.css?raw';
import { el, section } from './story-utils';

/**
 * SC1 made executable: role tokens render with no Tailwind and no build step.
 *
 * The page is rendered inside an iframe built from `srcdoc` so it inherits
 * nothing from Storybook's preview — not the preview's own stylesheets, not a
 * utility class. The only stylesheet in this story's graph is `semantic.css`,
 * which is what `tests/storybook.test.ts` asserts.
 */
const meta: Meta = { title: 'Foundations/Tokens only' };
export default meta;

function page(mode: 'light' | 'dark'): string {
  return `<!doctype html>
<html${mode === 'dark' ? ' data-theme="dark"' : ''}>
<head><meta charset="utf-8"><style>${semanticCss}
  body { margin: 0; padding: 1rem; background: var(--background); color: var(--foreground); font-family: var(--font-sans); }
  .card { background: var(--card); color: var(--card-foreground); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 1rem; }
  .button { background: var(--primary); color: var(--primary-foreground); border: 0; border-radius: var(--radius-md); padding: 0.5rem 1rem; font: inherit; }
  .button:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
</style></head>
<body>
  <div class="card">
    <h1 style="margin-block-start:0;font-size:1.125rem">No Tailwind, no build step</h1>
    <p>Only <code>semantic.css</code> is loaded. Tab to the button to see <code>--ring</code>.</p>
    <button class="button" type="button">Primary action</button>
  </div>
</body>
</html>`;
}

function frame(mode: 'light' | 'dark'): HTMLElement {
  const iframe = el('iframe', {
    title: `${mode} mode rendered from semantic.css alone`,
    style:
      'inline-size:100%;block-size:14rem;border:1px solid var(--border);border-radius:var(--radius-md)',
  });
  iframe.setAttribute('srcdoc', page(mode));
  return iframe;
}

export const Light: StoryObj = {
  render: () => section('Light — :root default', frame('light')),
};

export const Dark: StoryObj = {
  render: () => section("Dark — [data-theme='dark']", frame('dark')),
};
