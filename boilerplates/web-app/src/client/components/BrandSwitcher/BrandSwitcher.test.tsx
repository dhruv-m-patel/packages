// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { BrandSwitcher } from './index';
import brandsFile from '../../../../brands.json';

const { brands } = brandsFile;
const root = path.join(import.meta.dirname, '..', '..', '..', '..');

beforeAll(() => {
  // Radix Select drives its trigger through the Pointer Capture API, which
  // jsdom does not implement, and scrolls the open list into view.
  Element.prototype.hasPointerCapture = vi.fn(() => false);
  Element.prototype.setPointerCapture = vi.fn();
  Element.prototype.releasePointerCapture = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

beforeEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-brand');
});

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-brand');
});

describe('BrandSwitcher', () => {
  it('applies the default brand to the document element', async () => {
    render(<BrandSwitcher />);
    await waitFor(() =>
      expect(document.documentElement.getAttribute('data-brand')).toBe(
        brands[0].id
      )
    );
  });

  it('offers every brand the generator knows about', async () => {
    const user = userEvent.setup();
    render(<BrandSwitcher />);
    await user.click(screen.getByRole('combobox', { name: 'Brand' }));
    for (const entry of brands) {
      expect(
        await screen.findByRole('option', { name: entry.label })
      ).toBeInTheDocument();
    }
  });

  it('switches the document attribute when another brand is picked', async () => {
    const user = userEvent.setup();
    render(<BrandSwitcher />);
    await user.click(screen.getByRole('combobox', { name: 'Brand' }));
    await user.click(await screen.findByRole('option', { name: 'Ocean' }));
    await waitFor(() =>
      expect(document.documentElement.getAttribute('data-brand')).toBe('ocean')
    );
  });

  it('remembers the choice', async () => {
    const user = userEvent.setup();
    render(<BrandSwitcher />);
    await user.click(screen.getByRole('combobox', { name: 'Brand' }));
    await user.click(await screen.findByRole('option', { name: 'Sunset' }));
    await waitFor(() =>
      expect(localStorage.getItem('ui-brand')).toBe('sunset')
    );
  });

  it('restores a stored choice', async () => {
    localStorage.setItem('ui-brand', 'ocean');
    render(<BrandSwitcher />);
    await waitFor(() =>
      expect(document.documentElement.getAttribute('data-brand')).toBe('ocean')
    );
  });

  it('falls back to the default when storage holds an unknown brand', async () => {
    localStorage.setItem('ui-brand', 'not-a-brand');
    render(<BrandSwitcher />);
    await waitFor(() =>
      expect(document.documentElement.getAttribute('data-brand')).toBe(
        brands[0].id
      )
    );
  });
});

describe('generated brand stylesheet', () => {
  const css = readFileSync(
    path.join(root, 'src', 'client', 'styles', 'brands.css'),
    'utf8'
  );

  it('declares a scope for every brand in brands.json', () => {
    for (const entry of brands) {
      expect(css, entry.id).toContain(`:root[data-brand='${entry.id}'] {`);
    }
  });

  it('gives each brand its own dark and system-preference states', () => {
    for (const entry of brands) {
      expect(css, entry.id).toContain(
        `:root[data-brand='${entry.id}'][data-theme='dark'] {`
      );
      expect(css, entry.id).toContain(
        `:root[data-brand='${entry.id}']:not([data-theme='light']) {`
      );
    }
  });

  it('keeps an unscoped default so an app with no attribute still has tokens', () => {
    expect(css).toMatch(/\n:root \{/);
  });

  it('emits the global blocks once, not once per brand', () => {
    expect(css.match(/prefers-reduced-motion/g)).toHaveLength(1);
    expect(css.match(/forced-colors/g)).toHaveLength(1);
  });

  it('gives the brands genuinely different palettes', () => {
    const primaries = brands.map((entry) => {
      const block = css.split(`:root[data-brand='${entry.id}'] {`)[1];
      return /--primary: ([^;]+);/.exec(block)?.[1];
    });
    expect(new Set(primaries).size).toBe(brands.length);
  });
});
