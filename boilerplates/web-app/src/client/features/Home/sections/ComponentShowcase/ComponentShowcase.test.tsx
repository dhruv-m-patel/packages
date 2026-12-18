// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEventDefault from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import * as stories from './ComponentShowcase.stories';

describe('ComponentShowcase', () => {
  it('offers every tab, with Forms selected first', () => {
    render(<stories.Default />);

    for (const label of stories.TABS) {
      expect(screen.getByRole('tab', { name: label })).toBeInTheDocument();
    }
    expect(screen.getByRole('tab', { name: 'Forms' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('shows the forms examples by default', () => {
    render(<stories.Default />);
    expect(screen.getByLabelText('Work email')).toBeInTheDocument();
    expect(screen.getByLabelText('Accept terms')).toBeInTheDocument();
  });

  it('switches panels when another tab is selected', async () => {
    const user = userEventDefault.setup();
    render(<stories.Default />);

    await user.click(screen.getByRole('tab', { name: 'Feedback' }));

    expect(screen.getByRole('tab', { name: 'Feedback' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByText('Heads up')).toBeInTheDocument();
  });
});
