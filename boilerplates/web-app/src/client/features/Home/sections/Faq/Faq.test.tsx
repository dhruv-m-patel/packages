// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEventDefault from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import * as stories from './Faq.stories';

describe('Faq', () => {
  it('lists every question collapsed by default', () => {
    render(<stories.Default />);

    expect(
      screen.getByRole('button', { name: 'Where does code go?' })
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('expands an answer when its trigger is activated', async () => {
    const user = userEventDefault.setup();
    render(<stories.Default />);

    const trigger = screen.getByRole('button', {
      name: 'Which hooks cannot be server-rendered?',
    });
    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });
});
