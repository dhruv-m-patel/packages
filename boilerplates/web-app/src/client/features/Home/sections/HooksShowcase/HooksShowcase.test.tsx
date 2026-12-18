// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEventDefault from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import * as stories from './HooksShowcase.stories';

describe('HooksShowcase', () => {
  it('has a card for every demonstrated hook', () => {
    render(<stories.Default />);

    for (const hook of stories.DEMONSTRATED_HOOKS) {
      expect(screen.getByText(hook)).toBeInTheDocument();
    }
  });

  it('tracks the previous value as the counter advances', async () => {
    const user = userEventDefault.setup();
    render(<stories.Default />);

    expect(screen.getByText('now 0')).toBeInTheDocument();
    expect(screen.getByText('before —')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increment' }));

    expect(screen.getByText('now 1')).toBeInTheDocument();
    expect(screen.getByText('before 0')).toBeInTheDocument();
  });

  it('flips the toggle card between its two labels', async () => {
    const user = userEventDefault.setup();
    render(<stories.Default />);

    const toggle = screen.getByRole('button', { name: 'Off' });
    await user.click(toggle);

    expect(screen.getByRole('button', { name: 'On' })).toBeInTheDocument();
  });
});
