import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { composeStories } from '@storybook/react';
import * as stories from './ClientOnly.stories';

const composed = composeStories(stories);

describe('ClientOnly', () => {
  it('renders children once mounted', () => {
    render(<composed.Default />);
    expect(screen.getByText('Rendered after hydration')).toBeInTheDocument();
  });

  it('replaces the fallback with children after mount', () => {
    const { container } = render(<composed.WithFallback />);
    expect(screen.getByText('Rendered after hydration')).toBeInTheDocument();
    expect(container.querySelector('.animate-pulse')).not.toBeInTheDocument();
  });
});
