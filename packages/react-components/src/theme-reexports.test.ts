import { describe, expect, it } from 'vitest';
import * as library from './index';

/**
 * The theme layer moved to @dhruv-m-patel/design-system-react in Phase 6. These
 * assertions pin the surface an app sees, so the move cannot silently drop a
 * name that consumers import.
 */
describe('theme re-exports (SC4)', () => {
  it('still exposes the theme surface from the library barrel', () => {
    for (const name of [
      'ThemeProvider',
      'ThemeScope',
      'useTheme',
      'defineTheme',
    ]) {
      expect(library, name).toHaveProperty(name);
      expect(typeof (library as Record<string, unknown>)[name], name).toBe(
        'function'
      );
    }
  });

  it('no longer ships the local createTheme', () => {
    // Replaced by defineTheme, which validates and contrast-gates its input.
    expect(library).not.toHaveProperty('createTheme');
  });
});
