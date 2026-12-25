import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ThemeScope } from './ThemeScope';

const root = () => document.documentElement;

describe('ThemeScope (SC6)', () => {
  it('themes the boundary element itself, not only its descendants', () => {
    render(
      <ThemeScope mode="dark" data-testid="scope">
        <span data-testid="inside">inside</span>
      </ThemeScope>
    );
    const scope = screen.getByTestId('inside').parentElement;
    expect(scope?.getAttribute('data-theme')).toBe('dark');
    // The roles are declared on the element, so the element reads them too.
    expect(scope?.style.getPropertyValue('--background')).not.toBe('');
    expect(scope?.style.getPropertyValue('--foreground')).not.toBe('');
  });

  it('declares every role so nothing falls back to the document', () => {
    render(
      <ThemeScope mode="light">
        <span data-testid="inside">inside</span>
      </ThemeScope>
    );
    const scope = screen.getByTestId('inside').parentElement;
    expect(scope?.style.getPropertyValue('--ring')).not.toBe('');
    expect(scope?.style.getPropertyValue('--input')).not.toBe('');
  });

  it('resolves different values per mode', () => {
    const { unmount } = render(
      <ThemeScope mode="light">
        <span data-testid="inside">l</span>
      </ThemeScope>
    );
    const light = screen
      .getByTestId('inside')
      .parentElement?.style.getPropertyValue('--background');
    unmount();
    render(
      <ThemeScope mode="dark">
        <span data-testid="inside">d</span>
      </ThemeScope>
    );
    const dark = screen
      .getByTestId('inside')
      .parentElement?.style.getPropertyValue('--background');
    expect(light).not.toBe(dark);
  });

  it('applies scoped overrides', () => {
    render(
      <ThemeScope mode="light" overrides={{ primary: 'oklch(0.48 0.15 145)' }}>
        <span data-testid="inside">inside</span>
      </ThemeScope>
    );
    expect(
      screen
        .getByTestId('inside')
        .parentElement?.style.getPropertyValue('--primary')
    ).toBe('oklch(0.48 0.15 145)');
  });

  it('renders the requested element', () => {
    render(
      <ThemeScope as="section" className="panel">
        <span data-testid="inside">inside</span>
      </ThemeScope>
    );
    const scope = screen.getByTestId('inside').parentElement;
    expect(scope?.tagName).toBe('SECTION');
    expect(scope?.className).toBe('panel');
  });

  it('forwards arbitrary attributes to the rendered element', () => {
    render(
      <ThemeScope mode="light" id="panel" aria-label="Scoped panel">
        <span data-testid="inside">inside</span>
      </ThemeScope>
    );
    const scope = screen.getByTestId('inside').parentElement;
    expect(scope?.id).toBe('panel');
    expect(scope?.getAttribute('aria-label')).toBe('Scoped panel');
  });

  it('merges a caller style after the role properties', () => {
    render(
      <ThemeScope mode="light" style={{ padding: '1rem' }}>
        <span data-testid="inside">inside</span>
      </ThemeScope>
    );
    const scope = screen.getByTestId('inside').parentElement;
    expect(scope?.style.padding).toBe('1rem');
    expect(scope?.style.getPropertyValue('--background')).not.toBe('');
  });

  it('leaves the document element untouched', () => {
    render(
      <ThemeScope mode="dark">
        <span data-testid="inside">inside</span>
      </ThemeScope>
    );
    expect(root().hasAttribute('data-theme')).toBe(false);
  });
});

describe('ThemeScope — server rendering (5.5)', () => {
  it('renders a scope on the server with its roles inline', () => {
    const html = renderToString(
      <ThemeScope mode="dark">
        <span>scoped</span>
      </ThemeScope>
    );
    expect(html).toContain('data-theme="dark"');
    expect(html).toContain('--background:');
  });
});
