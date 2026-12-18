// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './SiteHeader.stories';

describe('SiteHeader', () => {
  it('renders the section navigation', () => {
    render(<stories.Light />);

    const nav = screen.getByRole('navigation', { name: 'Sections' });
    expect(nav).toBeInTheDocument();
    for (const label of ['Packages', 'Components', 'Hooks', 'API', 'FAQ']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('exposes an accessible dark mode control', () => {
    render(<stories.Light />);
    expect(
      screen.getByRole('switch', { name: 'Toggle dark mode' })
    ).toBeInTheDocument();
  });

  it('renders the connectivity badge after mount', () => {
    render(<stories.Dark />);
    // useOnline is ClientOnly-gated; jsdom reports navigator.onLine as true.
    expect(screen.getByText('online')).toBeInTheDocument();
  });
});
