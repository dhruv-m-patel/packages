import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createPortal } from 'react-dom';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from '../../theme/useTheme';

function Probe() {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      <button type="button" onClick={toggleTheme}>
        toggle
      </button>
      <button type="button" onClick={() => setTheme('dark')}>
        set dark
      </button>
      <button type="button" onClick={() => setTheme('system')}>
        set system
      </button>
    </div>
  );
}

const root = () => document.documentElement;

describe('ThemeProvider — DOM footprint (SC5)', () => {
  it('renders no element of its own', () => {
    const { container } = render(
      <ThemeProvider>
        <span data-testid="child">hi</span>
      </ThemeProvider>
    );
    // The child is the container's own first child: nothing wraps it.
    expect(container.firstElementChild).toBe(screen.getByTestId('child'));
    expect(container.querySelectorAll('div')).toHaveLength(0);
  });

  it('writes the mode to the document element, not to a wrapper', () => {
    render(
      <ThemeProvider defaultTheme="dark">
        <Probe />
      </ThemeProvider>
    );
    expect(root().getAttribute('data-theme')).toBe('dark');
  });

  it('removes the attribute in system mode so the media query decides', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider defaultTheme="dark">
        <Probe />
      </ThemeProvider>
    );
    expect(root().getAttribute('data-theme')).toBe('dark');
    await user.click(screen.getByText('set system'));
    expect(root().hasAttribute('data-theme')).toBe(false);
  });
});

describe('ThemeProvider — overrides reach portalled content', () => {
  function WithPortal() {
    return (
      <>
        <span data-testid="inline">inline</span>
        {createPortal(
          <span data-testid="portalled">portalled</span>,
          document.body
        )}
      </>
    );
  }

  it('puts overrides on documentElement, which a portal inherits', () => {
    render(
      <ThemeProvider overrides={{ primary: 'oklch(0.48 0.15 145)' }}>
        <WithPortal />
      </ThemeProvider>
    );
    expect(root().style.getPropertyValue('--primary')).toBe(
      'oklch(0.48 0.15 145)'
    );
    // The portalled node is outside the provider's subtree entirely — proving
    // the old wrapper-div approach could never have reached it.
    const portalled = screen.getByTestId('portalled');
    expect(portalled.closest('[data-testid="inline"]')).toBeNull();
    expect(root().contains(portalled)).toBe(true);
  });

  it('still forwards the deprecated overrides alias to defineTheme (6.3)', () => {
    // The prop is deprecated, not removed: dropping it would force a major
    // bump on every react-components consumer.
    render(
      <ThemeProvider overrides={{ ring: 'oklch(0.3 0.1 292)' }}>
        <Probe />
      </ThemeProvider>
    );
    expect(root().style.getPropertyValue('--ring')).toBe('oklch(0.3 0.1 292)');
  });

  it('overrides only the mode on screen, so each mode is gated on its own', () => {
    // A ring at 0.3 lightness clears 3:1 against every light surface but fails
    // every dark one. Overriding both modes at once would therefore throw for a
    // value that is perfectly valid in light mode.
    render(
      <ThemeProvider
        defaultTheme="light"
        overrides={{ ring: 'oklch(0.3 0.1 292)' }}
      >
        <Probe />
      </ThemeProvider>
    );
    expect(root().style.getPropertyValue('--ring')).toBe('oklch(0.3 0.1 292)');
  });

  it('falls back instead of crashing when the mode changes', async () => {
    const user = userEvent.setup();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <ThemeProvider
        defaultTheme="light"
        overrides={{ ring: 'oklch(0.3 0.1 292)' }}
      >
        <Probe />
      </ThemeProvider>
    );
    expect(root().style.getPropertyValue('--ring')).toBe('oklch(0.3 0.1 292)');

    // This ring clears 3:1 in light and fails it in dark. A throw here would
    // crash the host app on a user-facing toggle, so dark falls back to the
    // generated default and says so once.
    await user.click(screen.getByText('toggle'));
    expect(screen.getByTestId('resolved').textContent).toBe('dark');
    expect(root().style.getPropertyValue('--ring')).not.toBe(
      'oklch(0.3 0.1 292)'
    );
    expect(root().style.getPropertyValue('--ring')).not.toBe('');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"ring"'));
  });

  it('keeps the roles that pass and drops only the one that fails', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <ThemeProvider
        defaultTheme="dark"
        overrides={{
          primary: 'oklch(0.48 0.15 145)',
          ring: 'oklch(0.3 0.1 292)',
        }}
      >
        <Probe />
      </ThemeProvider>
    );
    expect(root().style.getPropertyValue('--primary')).toBe(
      'oklch(0.48 0.15 145)'
    );
    expect(root().style.getPropertyValue('--ring')).not.toBe(
      'oklch(0.3 0.1 292)'
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"ring"'));
  });

  it('still rejects a malformed value rather than absorbing it', () => {
    // A bad value is a mistake to fix, not a contrast tradeoff to absorb.
    expect(() =>
      render(
        <ThemeProvider overrides={{ primary: '#7c3aed' }}>
          <Probe />
        </ThemeProvider>
      )
    ).toThrow(/oklch/i);
  });

  it('writes no custom properties when given no overrides', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    );
    expect(root().style.getPropertyValue('--primary')).toBe('');
  });

  it('removes its properties on unmount', () => {
    const { unmount } = render(
      <ThemeProvider overrides={{ primary: 'oklch(0.48 0.15 145)' }}>
        <Probe />
      </ThemeProvider>
    );
    expect(root().style.getPropertyValue('--primary')).not.toBe('');
    unmount();
    expect(root().style.getPropertyValue('--primary')).toBe('');
  });

  it('never renders a value that fails its floor', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <ThemeProvider overrides={{ background: 'oklch(0.5 0 0)' }}>
        <Probe />
      </ThemeProvider>
    );
    // A mid-grey background cannot carry the default foreground, so it is
    // refused and the default background renders.
    expect(root().style.getPropertyValue('--background')).not.toBe(
      'oklch(0.5 0 0)'
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"background"'));
  });
});

describe('useTheme — surface preserved (5.3)', () => {
  it('defaults to system', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('theme').textContent).toBe('system');
  });

  it('resolves system to light when the OS prefers light', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('resolved').textContent).toBe('light');
  });

  it('applies an explicit mode', () => {
    render(
      <ThemeProvider defaultTheme="dark">
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('theme').textContent).toBe('dark');
    expect(screen.getByTestId('resolved').textContent).toBe('dark');
  });

  it('toggles light to dark and back', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    );
    await user.click(screen.getByText('toggle'));
    expect(screen.getByTestId('resolved').textContent).toBe('dark');
    await user.click(screen.getByText('toggle'));
    expect(screen.getByTestId('resolved').textContent).toBe('light');
  });

  it('persists to localStorage and reads it back', async () => {
    const user = userEvent.setup();
    const { unmount } = render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    );
    await user.click(screen.getByText('set dark'));
    expect(localStorage.getItem('ui-theme')).toBe('dark');
    unmount();

    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('theme').textContent).toBe('dark');
  });

  it('honours a custom storage key', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider defaultTheme="light" storageKey="custom-theme">
        <Probe />
      </ThemeProvider>
    );
    await user.click(screen.getByText('set dark'));
    expect(localStorage.getItem('custom-theme')).toBe('dark');
  });

  it('survives localStorage throwing', async () => {
    const user = userEvent.setup();
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(
      <ThemeProvider defaultTheme="light">
        <Probe />
      </ThemeProvider>
    );
    await user.click(screen.getByText('set dark'));
    expect(screen.getByTestId('theme').textContent).toBe('dark');
  });

  it('ignores a junk stored value', () => {
    window.localStorage.setItem('ui-theme', 'chartreuse');
    render(
      <ThemeProvider defaultTheme="dark">
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('theme').textContent).toBe('dark');
  });

  it('throws outside a provider', () => {
    expect(() => render(<Probe />)).toThrow(
      'useTheme must be used within a ThemeProvider'
    );
  });
});

describe('server rendering (5.5)', () => {
  it('renders without a DOM and without resolving preference in an effect', () => {
    // `useSyncExternalStore` needs a server snapshot or this throws. The
    // snapshot is `light`, which is what `:root` paints unconditionally, so the
    // markup is already correct before any effect runs.
    const html = renderToString(
      <ThemeProvider defaultTheme="system">
        <Probe />
      </ThemeProvider>
    );
    expect(html).toContain('>system<');
    expect(html).toContain('>light<');
  });

  it('emits no wrapper element in server markup either', () => {
    const html = renderToString(
      <ThemeProvider>
        <span>only child</span>
      </ThemeProvider>
    );
    expect(html).toBe('<span>only child</span>');
  });
});
