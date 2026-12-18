// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import * as stories from './PackageGrid.stories';

describe('PackageGrid', () => {
  it('documents every package in the monorepo', () => {
    render(<stories.Default />);

    for (const name of stories.EXPECTED_PACKAGES) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });

  it('names the file where each integration can be read', () => {
    render(<stories.Default />);
    expect(screen.getByText('src/server/api/')).toBeInTheDocument();
    expect(screen.getAllByText('eslint.config.js')).toHaveLength(2);
  });
});
