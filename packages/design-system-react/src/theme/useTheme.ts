'use client';

import { useContext } from 'react';
import { ThemeContext } from '../components/ThemeProvider/ThemeProvider';
import type { ThemeContextValue } from './types';

/**
 * Reads the current theme state and controls. Must be used inside a
 * `<ThemeProvider>`.
 *
 * @throws Error if used outside a ThemeProvider
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
