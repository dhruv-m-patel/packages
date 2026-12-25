import type { Meta, StoryObj } from '@storybook/html';
import { dimensions } from '../tokens/dimensions';
import { el, grid, section } from './story-utils';

const meta: Meta = { title: 'Foundations/Shape and motion' };
export default meta;

export const Radius: StoryObj = {
  render: () => {
    const wrapper = grid('8rem');
    for (const step of Object.keys(dimensions.radius)) {
      wrapper.append(
        el('div', { style: 'display:flex;flex-direction:column;gap:0.25rem' }, [
          el('div', {
            style: `background:var(--muted);border:1px solid var(--border);border-radius:var(--radius-${step});block-size:4rem`,
          }),
          el('code', { style: 'font-size:0.75rem' }, [`--radius-${step}`]),
        ])
      );
    }
    return section('Radius', wrapper);
  },
};

export const Typeface: StoryObj = {
  render: () =>
    section(
      'Typeface',
      el('div', {}, [
        el('p', { style: 'font-family:var(--font-sans);font-size:1.5rem' }, [
          'The quick brown fox jumps over the lazy dog',
        ]),
        el('code', { style: 'font-size:0.75rem' }, ['--font-sans']),
      ])
    ),
};

/**
 * Hover to run each duration. Under `prefers-reduced-motion: reduce` every
 * duration resolves to `0ms` from the stylesheet, so the transition stops
 * without the story knowing anything about the preference (SC16).
 */
export const Motion: StoryObj = {
  render: () => {
    const wrapper = el('div', {
      style: 'display:flex;flex-direction:column;gap:0.75rem',
    });
    const easings = ['standard', 'standard', 'emphasized'] as const;
    Object.keys(dimensions.duration).forEach((step, index) => {
      const ease = easings[index] ?? 'standard';
      const bar = el('div', {
        style: [
          'background:var(--primary)',
          'border-radius:var(--radius-sm)',
          'block-size:1.5rem',
          'inline-size:25%',
          `transition:inline-size var(--duration-${step}) var(--ease-${ease})`,
        ].join(';'),
      });
      bar.addEventListener('mouseenter', () => {
        bar.style.inlineSize = '100%';
      });
      bar.addEventListener('mouseleave', () => {
        bar.style.inlineSize = '25%';
      });
      wrapper.append(
        el('div', {}, [
          el('code', { style: 'font-size:0.75rem' }, [
            `--duration-${step} (${dimensions.duration[step]}) / --ease-${ease}`,
          ]),
          bar,
        ])
      );
    });
    return section('Motion — hover a bar', wrapper);
  },
};
