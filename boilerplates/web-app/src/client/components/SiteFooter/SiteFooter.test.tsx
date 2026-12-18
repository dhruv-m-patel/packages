// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './SiteFooter.stories';

describe('SiteFooter', () => {
  it('links to the API docs and health endpoints', () => {
    render(<stories.Default />);

    expect(screen.getByRole('link', { name: 'API docs' })).toHaveAttribute(
      'href',
      '/api/docs'
    );
    expect(screen.getByRole('link', { name: 'Health' })).toHaveAttribute(
      'href',
      '/health'
    );
  });
});
