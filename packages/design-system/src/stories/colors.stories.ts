import type { Meta, StoryObj } from '@storybook/html';
import { contrastRatio, TEXT_CONTRAST_MIN } from '../generate/contrast';
import { CONTRAST_PAIRS, NON_TEXT_PAIRS } from '../generate/theme';
import { defaultTokenSet } from '../tokens/roles';
import { roleOrder } from '../tokens/roles';
import { el, grid, section } from './story-utils';

const meta: Meta = { title: 'Foundations/Colour' };
export default meta;

function swatch(role: string): HTMLElement {
  return el(
    'div',
    { style: 'display:flex;flex-direction:column;gap:0.25rem' },
    [
      el('div', {
        style: `background:var(--${role});border:1px solid var(--border);border-radius:var(--radius-md);block-size:3rem`,
      }),
      el('code', { style: 'font-size:0.75rem' }, [`--${role}`]),
    ]
  );
}

/** Every role rendered from CSS custom properties, so the swatch follows the mode. */
export const Roles: StoryObj = {
  render: () => {
    const wrapper = grid();
    for (const role of roleOrder) {
      wrapper.append(swatch(role));
    }
    return section('Roles', wrapper);
  },
};

/**
 * Measured live from the token set rather than from a recorded table, so the
 * story fails visibly if the generator's output ever drifts below the floor.
 */
export const Contrast: StoryObj = {
  render: () => {
    const set = defaultTokenSet();
    const mode =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'dark'
        : 'light';
    const table = el('table', {
      style: 'border-collapse:collapse;inline-size:100%;font-size:0.875rem',
    });
    table.append(
      el('thead', {}, [
        el('tr', {}, [
          el('th', { style: 'text-align:left;padding:0.375rem' }, ['Pair']),
          el('th', { style: 'text-align:right;padding:0.375rem' }, ['Ratio']),
          el('th', { style: 'text-align:right;padding:0.375rem' }, ['Floor']),
        ]),
      ])
    );
    const body = el('tbody');
    const rows: Array<[string, string, number]> = [
      ...CONTRAST_PAIRS.map(
        ([surface, text]) => [surface, text, TEXT_CONTRAST_MIN] as const
      ),
      ...NON_TEXT_PAIRS.map(([surface, mark]) => [surface, mark, 3] as const),
    ].map(([a, b, floor]) => [a, b, floor]);

    for (const [surface, text, floor] of rows) {
      const ratio = contrastRatio(
        set.roles[mode][text],
        set.roles[mode][surface]
      );
      body.append(
        el('tr', { style: 'border-block-start:1px solid var(--border)' }, [
          el('td', { style: 'padding:0.375rem' }, [`${text} on ${surface}`]),
          el('td', { style: 'padding:0.375rem;text-align:right' }, [
            ratio.toFixed(2),
          ]),
          el('td', { style: 'padding:0.375rem;text-align:right' }, [
            floor.toFixed(1),
          ]),
        ])
      );
    }
    table.append(body);
    return section(`Measured contrast — ${mode}`, table);
  },
};
