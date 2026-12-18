import { describe, expect, it } from 'vitest';
import { render } from '../src/client/entry-server';

describe('entry-server render', () => {
  it('returns markup matching the web-app SSR contract', async () => {
    const { html, head } = await render('/');

    expect(html).toContain(
      'One page that shows how every package fits together.'
    );
    expect(html).toContain('The API behind this page');
    expect(head).toContain('<meta name="description"');
  });

  it('keeps browser-global hooks out of the server render', async () => {
    // Regression guard. useEventListener defaults its target to `window`, which
    // is undefined in Node, so rendering it outside <ClientOnly> throws.
    // useOnline would not throw but would render the offline branch and then
    // flip on hydration. `useInterval` is gated for the same reason, and its
    // copy is unique to the gated subtree -- if it appears in the server HTML,
    // something escaped the gate.
    const { html } = await render('/');
    expect(html).not.toContain('seconds since hydration');
  });
});
