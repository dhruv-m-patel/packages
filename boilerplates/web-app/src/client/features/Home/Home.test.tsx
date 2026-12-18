// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './Home.stories';
import { stubWidgetsFetch } from './sections/ApiSection/ApiSection.stories';

describe('Home', () => {
  it('composes every section in order, with header and footer', () => {
    const restore = stubWidgetsFetch();
    try {
      render(<stories.Default />);

      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('main')).toBeInTheDocument();
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();

      const headings = screen
        .getAllByRole('heading', { level: 2 })
        .map((h) => h.textContent);
      expect(headings).toEqual(stories.SECTION_HEADINGS);
    } finally {
      restore();
    }
  });
});
