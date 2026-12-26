import type { DimensionTokens } from '../types';

/**
 * Non-colour design values. Lives apart from the role tier because the
 * generator needs it and the role tier imports the generator — sharing a module
 * would close an import cycle.
 */
export const dimensions: DimensionTokens = {
  radius: {
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '0.75rem',
  },
  shadow: {
    sm: '0 1px 1px 0 rgb(0 0 0 / 0.05), 0 1px 2px 0 rgb(0 0 0 / 0.02)',
  },
  font: {
    sans: "'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif",
  },
  duration: {
    fast: '120ms',
    normal: '200ms',
    slow: '320ms',
  },
  ease: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasized: 'cubic-bezier(0.3, 0, 0, 1)',
  },
};
