// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './ClientOnly.stories';

describe('ClientOnly', () => {
  it('renders children once mounted', () => {
    render(<stories.Default />);
    expect(screen.getByText('client content')).toBeInTheDocument();
  });

  it('swaps the fallback for children after mount', () => {
    render(<stories.WithFallback />);
    expect(screen.getByText('client content')).toBeInTheDocument();
    expect(screen.queryByText('loading…')).not.toBeInTheDocument();
  });
});
