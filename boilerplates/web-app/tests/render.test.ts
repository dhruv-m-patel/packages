import { describe, expect, it } from 'vitest';
import { render } from '../src/entry-server';

describe('entry-server render', () => {
  it('returns markup matching the web-app SSR contract', async () => {
    const { html, head } = await render('/');

    expect(html).toContain('One page, every package.');
    expect(head).toContain('<meta name="description"');
  });

  it('server-renders without touching browser globals', async () => {
    // Regression guard: useOnline and useEventListener read navigator/window
    // during render. If either is called outside <ClientOnly>, this throws.
    await expect(render('/')).resolves.toBeDefined();
  });
});
