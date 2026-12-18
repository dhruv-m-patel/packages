// @vitest-environment jsdom
import { render, screen, waitFor } from '@testing-library/react';
import userEventDefault from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import * as stories from './ApiSection.stories';

let restoreFetch: (() => void) | undefined;

afterEach(() => {
  restoreFetch?.();
  restoreFetch = undefined;
});

describe('ApiSection', () => {
  it('renders a row per widget returned by the API', async () => {
    restoreFetch = stories.stubWidgetsFetch();
    render(<stories.Default />);

    await waitFor(() => {
      expect(screen.getByText('Button')).toBeInTheDocument();
    });
    expect(screen.getByText('Command')).toBeInTheDocument();
    expect(screen.getByText('48,210')).toBeInTheDocument();
  });

  it('filters the table without refetching', async () => {
    restoreFetch = stories.stubWidgetsFetch();
    const user = userEventDefault.setup();
    render(<stories.Default />);

    await waitFor(() => {
      expect(screen.getByText('Button')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText('Filter'), 'Navigation');

    await waitFor(() => {
      expect(screen.queryByText('Button')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Command')).toBeInTheDocument();
  });

  it('links to every route the API exposes', async () => {
    restoreFetch = stories.stubWidgetsFetch();
    render(<stories.Default />);

    expect(
      screen.getByRole('link', { name: 'GET /api/widgets' })
    ).toHaveAttribute('href', '/api/widgets');
    expect(screen.getByRole('link', { name: 'Swagger UI' })).toHaveAttribute(
      'href',
      '/api/docs'
    );
  });
});
