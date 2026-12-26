/// <reference types="vite/client" />
import * as React from 'react';
import { composeStories } from '@storybook/react';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import * as matchers from 'vitest-axe/matchers';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup } from '@testing-library/react';

expect.extend(matchers);

/**
 * vitest-axe 0.1.0 augments vitest 0.x's `Assertion`, which vitest 3 no longer
 * exposes under that name, so the matcher works at runtime but is invisible to
 * tsc. Declared here rather than pinning an older vitest.
 */
declare module 'vitest' {
  interface Assertion {
    toHaveNoViolations(): void;
  }
}

/**
 * One suite rather than an assertion per component test file: accessibility is
 * a property of the rendered output, and the stories already describe every
 * component in its intended states with valid props. Enumerating them here
 * means a component added with a story is covered without anyone remembering
 * to add an axe call.
 */
const modules = import.meta.glob<Record<string, unknown>>(
  './components/*/*.stories.tsx',
  { eager: true }
);

/**
 * Two rules cannot be evaluated under jsdom, so they are turned off for the
 * components they affect rather than left to fail:
 *
 * - `aria-required-attr` on Resizable. `react-resizable-panels` sets
 *   `aria-valuenow` on the resize handle with `setAttribute`, computed from the
 *   measured sizes of the panels. jsdom lays nothing out, so every panel
 *   measures zero, the computed value is null and the attribute is never
 *   written. A browser sets it.
 * - `frame-tested` and friends on anything containing an `<iframe>`. axe
 *   injects itself into the frame to check it, which jsdom's frame messaging
 *   rejects outright with "Respondable target must be a frame in the current
 *   window".
 *
 * Both are environment limits, not defects. The Storybook a11y addon runs the
 * same rules in a real browser, where they do apply.
 */
const JSDOM_LIMITS: Record<string, string[]> = {
  Resizable: ['aria-required-attr'],
};

function optionsFor(label: string) {
  const component = label.split(' / ')[0];
  const disabled = JSDOM_LIMITS[component] ?? [];
  return {
    iframes: false,
    rules: Object.fromEntries(
      disabled.map((rule) => [rule, { enabled: false }])
    ),
  };
}

afterEach(cleanup);

const stories = Object.entries(modules).flatMap(([file, module]) => {
  const composed = composeStories(
    module as Parameters<typeof composeStories>[0]
  );
  const name = file.split('/').at(-2) ?? file;
  return Object.entries(composed).map(
    ([story, Story]) =>
      [`${name} / ${story}`, Story as unknown as React.ComponentType] as const
  );
});

describe('accessibility', () => {
  it('found stories to check', () => {
    expect(stories.length).toBeGreaterThan(40);
  });

  it.each(stories)('%s has no axe violations', async (label, Story) => {
    const { container } = render(<Story />);
    expect(await axe(container, optionsFor(label))).toHaveNoViolations();
  });

  it('reports a violation when there is one to find', async () => {
    // Proves the assertion can fail. Without this, a silently broken axe setup
    // would read as 40-odd passing accessibility checks.
    const { container } = render(
      // The missing alt is the point of the fixture, and the lint rule firing
      // on it is itself evidence that the rule works.
      // eslint-disable-next-line jsx-a11y/alt-text
      (<img src="chart.png" />) as React.ReactElement
    );
    const result = await axe(container);
    expect(Object.keys(result.violations).length).toBeGreaterThan(0);
    expect(result.violations.map((v) => v.id)).toContain('image-alt');
  });
});
