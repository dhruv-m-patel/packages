// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './Hero.stories';

describe('Hero', () => {
  it('states the headline and both calls to action', () => {
    render(<stories.Default />);

    expect(
      screen.getByRole('heading', {
        name: /One page that shows how every package fits together\./,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Browse the components' })
    ).toHaveAttribute('href', '#components');
    expect(
      screen.getByRole('link', { name: 'Open the API docs' })
    ).toHaveAttribute('href', '/api/docs');
  });

  it('summarises the stack in the stat row', () => {
    render(<stories.Default />);
    for (const label of [
      'packages wired',
      'Vite + Express',
      'validated API',
      'runtime config',
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });
});
