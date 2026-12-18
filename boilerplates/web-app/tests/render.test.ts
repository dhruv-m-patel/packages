import { describe, expect, it } from 'vitest';
import { render } from '../src/entry-server';

describe('entry-server render', () => {
  it('returns markup matching the web-app SSR contract', async () => {
    const { html, head } = await render('/');

    expect(html).toContain('One page, every package.');
    expect(head).toContain('<meta name="description"');
  });

  it('keeps browser-global hooks out of the server render', async () => {
    // Regression guard. useEventListener defaults its target to `window`, which
    // is undefined in Node, so rendering it outside <ClientOnly> throws.
    // useOnline would not throw but would render the offline branch and then
    // flip on hydration. Neither should reach the server render.
    const { html } = await render('/');
    await expect(render('/')).resolves.toBeDefined();
    expect(html).not.toContain('offline');
  });
});
