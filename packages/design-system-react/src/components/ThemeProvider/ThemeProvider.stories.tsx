import type { Meta, StoryObj } from '@storybook/react';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from '../../theme/useTheme';

const meta: Meta<typeof ThemeProvider> = {
  title: 'Theming/ThemeProvider',
  component: ThemeProvider,
};
export default meta;

function Panel({ label }: { label: string }) {
  return (
    <div
      style={{
        background: 'var(--card)',
        color: 'var(--card-foreground)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '1rem',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <p style={{ marginBlockStart: 0 }}>{label}</p>
      <button
        type="button"
        style={{
          background: 'var(--primary)',
          color: 'var(--primary-foreground)',
          border: 0,
          borderRadius: 'var(--radius-md)',
          padding: '0.5rem 1rem',
          font: 'inherit',
        }}
      >
        Primary action
      </button>
    </div>
  );
}

function ModeSwitch() {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <p style={{ margin: 0, fontFamily: 'var(--font-sans)' }}>
        requested <code>{theme}</code>, in effect <code>{resolvedTheme}</code>
      </p>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="button" onClick={toggleTheme}>
          Toggle
        </button>
        <button type="button" onClick={() => setTheme('system')}>
          Follow system
        </button>
      </div>
      <Panel label="Themed from role tokens only" />
    </div>
  );
}

export const ModeSwitching: StoryObj = {
  render: () => (
    <ThemeProvider defaultTheme="system">
      <ModeSwitch />
    </ThemeProvider>
  ),
};

/**
 * The override lands on `documentElement`, so it reaches content rendered
 * through a portal as well as content inside the provider's subtree.
 */
export const Overrides: StoryObj = {
  render: () => (
    <ThemeProvider overrides={{ primary: 'oklch(0.48 0.15 145)' }}>
      <ModeSwitch />
    </ThemeProvider>
  ),
};
