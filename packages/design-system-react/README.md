# @dhruv-m-patel/design-system-react

React theming for the design system: a provider that writes the mode to the
document, a scope that themes one subtree, and the hooks that read both.

## Generating your own DESIGN.md

`DESIGN.md` is a readable description of a palette — the roles, their values,
the shape and motion tokens — that people and coding agents can consult. You do
not need one, and nothing in these packages reads it.

If you want one, you do **not** have to install anything. Run the generator
straight from the registry:

```bash
yarn dlx -p @dhruv-m-patel/design-system ds design
```

The `-p` is required because the binary is called `ds` while the package is
`@dhruv-m-patel/design-system`. That writes `DESIGN.md` beside your
`package.json`, named and versioned from it, and leaves nothing behind — no
dependency, no lockfile entry.

Describe your own palette instead of the default with `--brand`:

```bash
yarn dlx -p @dhruv-m-patel/design-system ds design --brand 'oklch(0.58 0.13 220)'
```

The colour is gamut-mapped and contrast-gated on the way in, so the document
describes what you would actually ship rather than what you asked for. A value
that is not an `oklch()` colour exits non-zero with an example instead of
guessing.

To keep the committed file honest, `--check` regenerates in memory and exits
non-zero when it has drifted. It needs no install either, so it works as a CI
step as it stands:

```bash
yarn dlx -p @dhruv-m-patel/design-system ds design --check
```

Commit the result and treat it as output. Editing it by hand only makes
`--check` fail.

Keeping the core out of your dependencies is the point. Your tokens already
arrive through the stylesheet this package publishes; installing the core as
well means importing tokens from two places, which is how two copies drift. The
one case that does need it as a `devDependency` is generating a document per
palette when you ship more than one — that needs the `emitDesignMd` API rather
than the command.

---

## What it is

This package is a complete, self-contained theming layer. Install it on its own
and you get a token stylesheet, light/dark/system mode switching, per-subtree
theming, and contrast-gated palette overrides. You do not need
`@dhruv-m-patel/design-system` (it comes along as a dependency), you do not need
`@dhruv-m-patel/react-components`, and you do not need Tailwind.

What it gives your components is a set of CSS custom properties. There are 23
colour roles — `--background`, `--foreground`, `--card`, `--primary`,
`--destructive`, `--border`, `--ring` and the rest — plus `--radius-*`,
`--shadow-sm`, `--font-sans`, `--duration-*` and `--ease-*`. Read them with
`var()` from any styling approach you like: plain CSS, CSS modules,
styled-components, inline styles.

ESM-only. Fully typed. Node 22 or later.

## Install

```bash
yarn add @dhruv-m-patel/design-system-react react react-dom
```

React 18 and React 19 are both supported peers.

## Import the stylesheet — this step is required

```ts
// src/main.tsx — once, at the app root
import '@dhruv-m-patel/design-system-react/styles';
```

Skip it and nothing works. `ThemeProvider` will faithfully write
`data-theme="dark"` onto a document where no rule reads that attribute, no
custom property is defined, and `var(--background)` resolves to nothing. The
components render; they are simply unstyled.

The shipped file is self-contained — every `@import` is inlined at build time —
so a plain `<link>` works too if you are not running a bundler:

```html
<link
  rel="stylesheet"
  href="/node_modules/@dhruv-m-patel/design-system-react/dist/styles/theme.css"
/>
```

Three things arrive with it. The OKLCH primitives (`--brand-*`, `--grey-*`) the
roles are built from. The roles themselves, in all three mode states: light
unconditionally on `:root`, dark under `prefers-color-scheme`, and either one
under `[data-theme]` — since all three live in CSS, the first paint is already
correct, with no blocking script and no flash of the wrong theme. And a small
preflight in `@layer ds-base` that sets `body` background, colour and font and
points `border-color` at `--border`; being in a layer, your own rules beat it
without `!important`.

Reduced motion collapses every duration to `0ms`. Under `forced-colors: active`
the palette steps aside and hands the roles to the user's own system colours.

## Quick start

```tsx
import { ThemeProvider, useTheme } from '@dhruv-m-patel/design-system-react';
import '@dhruv-m-patel/design-system-react/styles';

function ModeSwitch() {
  const { theme, resolvedTheme, toggleTheme, setTheme } = useTheme();
  return (
    <>
      <p>
        requested <code>{theme}</code>, in effect <code>{resolvedTheme}</code>
      </p>
      <button type="button" onClick={toggleTheme}>
        Toggle
      </button>
      <button type="button" onClick={() => setTheme('system')}>
        Follow system
      </button>
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ModeSwitch />
    </ThemeProvider>
  );
}
```

Then style against the roles:

```css
.panel {
  background: var(--card);
  color: var(--card-foreground);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  transition: background var(--duration-normal) var(--ease-standard);
}
```

## ThemeProvider or ThemeScope

They solve different problems, and most apps want the first one.

### ThemeProvider — the document's mode

`ThemeProvider` renders **no DOM node at all**. Its children are its output;
server markup for `<ThemeProvider><span>hi</span></ThemeProvider>` is exactly
`<span>hi</span>`. The mode goes onto `document.documentElement` as a
`data-theme` attribute, and in `system` mode the attribute is _removed_ rather
than set, which hands the decision back to the `prefers-color-scheme` media
query.

Use it once, at the root, for the app's mode. It is the only one of the two that
gives you `useTheme`.

```tsx
<ThemeProvider defaultTheme="system" storageKey="ui-theme">
  <App />
</ThemeProvider>
```

| Prop           | Type                    | Default      | Notes                                  |
| -------------- | ----------------------- | ------------ | -------------------------------------- |
| `children`     | `ReactNode`             | —            |                                        |
| `defaultTheme` | `ThemeMode`             | `'system'`   | Used when nothing is stored yet.       |
| `storageKey`   | `string`                | `'ui-theme'` | `localStorage` key for the preference. |
| `overrides`    | `Partial<ColorPalette>` | —            | Deprecated. See below.                 |

The preference survives a reload. A blocked or unavailable `localStorage` —
private browsing, blocked cookies — is caught and ignored rather than thrown, and
a stored value that is not one of the three modes is discarded in favour of
`defaultTheme`.

### ThemeScope — one subtree

`ThemeScope` themes a region. It renders a real element (a `div` by default,
anything via `as`), tags it `data-theme`, and writes all 23 role properties onto
it inline. Two scopes in different modes can sit side by side in one document:

```tsx
<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
  <ThemeScope mode="light" style={{ padding: '1rem' }}>
    <Preview />
  </ThemeScope>
  <ThemeScope mode="dark" style={{ padding: '1rem' }}>
    <Preview />
  </ThemeScope>
</div>
```

The roles land on the scope element itself, not only on its descendants. That
matters because the stylesheet's mode blocks are scoped to `:root`, which nothing
below `<html>` can match — re-declaring the roles inline is what makes the
boundary element themed rather than just the things inside it.

| Prop        | Type                    | Default   | Notes                                                   |
| ----------- | ----------------------- | --------- | ------------------------------------------------------- |
| `children`  | `ReactNode`             | —         |                                                         |
| `mode`      | `ResolvedTheme`         | `'light'` | `'light'` or `'dark'`. Never `'system'`.                |
| `overrides` | `Partial<ColorPalette>` | —         | Applies to this subtree and this mode.                  |
| `as`        | `ElementType`           | `'div'`   | The element to render.                                  |
| `className` | `string`                | —         |                                                         |
| `style`     | `CSSProperties`         | —         | Merged after the roles, so a caller cannot clobber one. |

Anything else you pass — `id`, `data-*`, `aria-*` — is forwarded to the rendered
element.

`ThemeScope` does not touch `document.documentElement`, and it does not provide
`useTheme`. Nest it inside a `ThemeProvider` when you want both.

### Picking one

| You want                                         | Use             |
| ------------------------------------------------ | --------------- |
| App-wide light/dark with a user toggle           | `ThemeProvider` |
| `useTheme`, `setTheme`, `toggleTheme`            | `ThemeProvider` |
| Overlays, dialogs and toasts to follow the theme | `ThemeProvider` |
| Both modes visible at once (docs, previews)      | `ThemeScope`    |
| One panel in a fixed mode, whatever the app does | `ThemeScope`    |
| A brand-coloured section inside a neutral page   | `ThemeScope`    |

The overlay row is the one that catches people out. Portalled content — a modal,
a popover, a toast — mounts outside your React subtree, so it inherits from
`documentElement` and not from a wrapper element. `ThemeProvider` writes there,
so portals follow it. `ThemeScope` writes to its own element, so portals rendered
from inside a scope escape it. Theme the document when overlays have to match.

## Overriding roles

Two routes, with different tradeoffs.

### At build time — `defineTheme`

Preferred. `defineTheme` is re-exported here, so you can validate a palette
without installing the core package:

```ts
import { defineTheme } from '@dhruv-m-patel/design-system-react';

const tokens = defineTheme({ brand: 'oklch(0.55 0.2 155)' });
// tokens.roles.light.primary, tokens.roles.dark.ring, …
```

It takes a brand colour, a prestructured token object, or both — file values win
role by role over generated ones — and returns a validated `TokenSet`. Overrides
given this way are checked against **both** modes and the call throws if either
fails, which is the point: a palette that cannot meet the floor is a defect you
want to see in CI rather than in production.

`defineTheme` returns tokens; it does not emit CSS. Write
`tokens.roles[mode][role]` into your own stylesheet, or install
`@dhruv-m-patel/design-system` for its emitters and `ds` CLI.

`generateTheme` is also re-exported, for the brand-colour generation step on its
own.

### At runtime — the `overrides` prop

`ThemeProvider`'s `overrides` prop is **deprecated**. It still works and is not
going away in a minor release — removing it would force a major bump on every
`react-components` consumer — but prefer `defineTheme` or `ThemeScope`. Two
reasons: it re-runs the contrast gates on every render, and the values land in an
effect, which is after the first paint.

When you do use it, the values are written as inline custom properties on
`documentElement` and removed again on unmount.

## How the contrast gate behaves

Every foreground/background pair has to clear WCAG 2.x 4.5:1, and every focus
ring 3:1. Overrides are no exception — but at runtime a failure is handled
rather than thrown.

**Overrides apply to the mode currently on screen, not to both.** A single value
usually cannot satisfy light and dark at once. A measured example: a `ring` at
`oklch(0.3 0.1 292)` clears 3:1 against every light surface and fails against
every dark one. Gating both modes together would reject a value that is perfectly
good in the mode the user is actually looking at.

So the gates re-run when the mode changes, and a role that fails **its own
mode's** floor is dropped:

- The failing role falls back to the generated default. Every other override in
  the same object is kept.
- `ThemeProvider` logs a `console.warn` naming the refused roles once, with the
  mode. It is suppressed when `process.env.NODE_ENV === 'production'`.
  `ThemeScope` applies the same gate silently — a scoped override that fails
  falls back without a message.
- Nothing throws. A user toggling the theme must not crash the app mid-session,
  which is the whole reason the failure is absorbed instead of raised.

Give `ThemeProvider` `{ primary: 'oklch(0.48 0.15 145)', ring: 'oklch(0.3 0.1 292)' }`
in dark mode and `--primary` is applied, `--ring` is not, and the console says
which one lost and why. Whatever ends up rendering has passed its floor.

A **malformed** value still throws. `'#7c3aed'` where an `oklch()` string belongs
is a mistake to fix, not a tradeoff to absorb.

## Server rendering

Both components render on the server.

`useSystemTheme` reads `prefers-color-scheme` through `useSyncExternalStore`
rather than an effect, so there is no one-paint-late correction. On the server it
reports `light`, which is exactly what `:root` paints unconditionally; the dark
branch is a media query, so the browser already has the right mode before any
JavaScript reads the value.

`ThemeProvider` emits no wrapper element in server markup either, so it cannot
disturb your hydration tree.

## Exports

```ts
import {
  ThemeProvider,
  ThemeContext,
  ThemeScope,
  useTheme,
  useSystemTheme,
  defineTheme,
  generateTheme,
} from '@dhruv-m-patel/design-system-react';

import type {
  ThemeProviderProps,
  ThemeScopeProps,
  ThemeMode,
  ResolvedTheme,
  ThemeContextValue,
  ColorPalette,
  RoleName,
  TokenSet,
  DefineThemeOptions,
  GenerateThemeOptions,
} from '@dhruv-m-patel/design-system-react';
```

| Export           | What it is                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| `ThemeProvider`  | Mode state and controls. Writes `data-theme` to `documentElement`. Renders no DOM node.                |
| `ThemeScope`     | Themes one subtree by writing the roles inline on the element it renders.                              |
| `ThemeContext`   | The raw context, for anyone wiring their own consumer.                                                 |
| `useTheme`       | `{ theme, resolvedTheme, setTheme, toggleTheme }`. Throws outside a `ThemeProvider`.                   |
| `useSystemTheme` | The operating system's preference as `'light'` or `'dark'`. Works without a provider.                  |
| `defineTheme`    | Re-exported from the core. Builds a validated `TokenSet` from a brand colour, a token object, or both. |
| `generateTheme`  | Re-exported from the core. Generates a palette from one brand colour.                                  |
| `ThemeMode`      | `'light' \| 'dark' \| 'system'` — what was asked for.                                                  |
| `ResolvedTheme`  | `'light' \| 'dark'` — what is in effect.                                                               |
| `ColorPalette`   | `Record<RoleName, string>`. Pass a `Partial` of it as `overrides`.                                     |
| `RoleName`       | The 23 role names as a union.                                                                          |
| `TokenSet`       | What `defineTheme` returns: primitives, both role sets, dimensions.                                    |

`theme` and `resolvedTheme` are not the same field and the difference shows up in
UI. `theme` is the request and can be `'system'`; `resolvedTheme` is always
`'light'` or `'dark'`. A mode switch that highlights the active button reads
`theme`; an icon that shows a sun or a moon reads `resolvedTheme`.

Note that `@dhruv-m-patel/design-system/node` is deliberately not re-exported
here — it imports `node:fs` and would break a browser bundle.

## Tailwind is not required

Anyone arriving from `@dhruv-m-patel/react-components` will assume otherwise, so
to say it plainly: this package has no Tailwind dependency, no peer dependency on
it, and no configuration step. The
shipped stylesheet carries no `@theme` block, no `--color-*` aliases and no
`@custom-variant` — that mapping is excluded on purpose. This package binds
React, not Tailwind.

Tailwind works fine alongside it. If you want the utility mapping (`bg-primary`,
`text-muted-foreground`), import `@dhruv-m-patel/design-system/css/theme.css`
from the core or use `react-components`, which ships it already compiled.

## DESIGN.md is output, not input

The `DESIGN.md` in this package is generated from the same `TokenSet` the
stylesheet is built from, and `yarn design:lint` fails if the committed file has
drifted from freshly generated output.

Nothing reads a consumer's `DESIGN.md`. There is no parser and no convention
where a document in your repository configures the theme. If you want one for
your own tokens, generate it — the core package's `ds` CLI does that. Do not
hand-maintain it as a source of truth; it would be a second copy of the palette
and it would drift the first time a token moved.

## Local development

```bash
yarn workspace @dhruv-m-patel/design-system-react run build
yarn workspace @dhruv-m-patel/design-system-react run test
yarn workspace @dhruv-m-patel/design-system-react run storybook   # :6009
```

## License

MIT
