'use client';

import {
  useMemo,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from 'react';
import {
  defaultTokenSet,
  defineTheme,
  roleOrder,
} from '@dhruv-m-patel/design-system';
import type { ColorPalette, ResolvedTheme } from '../../theme/types';

export interface ThemeScopeProps {
  children: ReactNode;
  /** Merged after the role properties, so a caller cannot clobber a role. */
  style?: CSSProperties;
  /** The mode this subtree renders in, regardless of the document's mode. */
  mode?: ResolvedTheme;
  /** Role overrides for this subtree only. */
  overrides?: Partial<ColorPalette>;
  /** Element to render. Defaults to `div`. */
  as?: ElementType;
  className?: string;
  /** Forwarded to the rendered element — `id`, `data-*`, `aria-*` and so on. */
  [prop: string]: unknown;
}

/**
 * Themes one subtree independently of the document (SC6).
 *
 * The role values are written as inline custom properties on the scope element
 * itself, not only on its descendants — `semantic.css` scopes its mode blocks to
 * `:root`, which no element below `<html>` can match, so re-declaring the roles
 * here is what makes the boundary element itself themed rather than merely its
 * children.
 *
 * Content this subtree renders through a portal escapes the scope, because a
 * portal moves the node out from under this element. Theme the document instead
 * when overlays have to follow.
 */
export function ThemeScope({
  children,
  mode = 'light',
  overrides,
  as: Component = 'div',
  className,
  style,
  ...rest
}: ThemeScopeProps) {
  const roleProperties = useMemo(() => {
    const set =
      overrides && Object.keys(overrides).length > 0
        ? // Only this scope's own mode is overridden — see ThemeProvider for why
          // one palette cannot satisfy both modes' contrast gates.
          defineTheme({ tokens: { roles: { [mode]: overrides } } })
        : defaultTokenSet();
    const properties: Record<string, string> = {};
    for (const role of roleOrder) {
      properties[`--${role}`] = set.roles[mode][role];
    }
    return properties;
  }, [mode, overrides]);

  return (
    <Component
      {...rest}
      data-theme={mode}
      className={className}
      style={{ ...roleProperties, ...style }}
    >
      {children}
    </Component>
  );
}
ThemeScope.displayName = 'ThemeScope';
