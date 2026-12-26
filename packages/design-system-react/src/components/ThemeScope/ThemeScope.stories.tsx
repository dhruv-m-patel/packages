import type { Meta, StoryObj } from '@storybook/react';
import { ThemeScope } from './ThemeScope';

const meta: Meta<typeof ThemeScope> = {
  title: 'Theming/ThemeScope',
  component: ThemeScope,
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

/** Both modes side by side in one document, each scope themed on itself. */
export const Scoped: StoryObj = {
  render: () => (
    <div
      style={{ display: 'grid', gap: '1rem', gridTemplateColumns: '1fr 1fr' }}
    >
      <ThemeScope mode="light" style={{ padding: '1rem' }}>
        <Panel label="ThemeScope mode=light" />
      </ThemeScope>
      <ThemeScope mode="dark" style={{ padding: '1rem' }}>
        <Panel label="ThemeScope mode=dark" />
      </ThemeScope>
    </div>
  ),
};
