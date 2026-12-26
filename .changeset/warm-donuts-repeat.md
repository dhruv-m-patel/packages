---
'@dhruv-m-patel/react-components': minor
---

Move theming to the design system and ship a precompiled stylesheet.

`ThemeProvider`, `ThemeScope`, `useTheme` and `defineTheme` are now re-exported
from `@dhruv-m-patel/design-system-react`, so the API is unchanged for anyone
importing them from this package, and the palette is generated and
contrast-gated rather than hand-authored. See `DESIGN.md` for the resulting role
values.

Two changes need care on upgrade:

- **Mode is the `data-theme` attribute, not a `.dark` class.** Application code
  matching on `.dark` will stop matching. The `dark:` variant still works —
  it is defined as
  `@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *))`.
- **`tailwindcss` is now an optional peer dependency.** The shipped stylesheet
  carries the utility classes these components use, so consumers no longer need
  an `@source` line pointing into this package's `dist/`. Keeping one is not
  harmful but emits a second copy of every utility.

`secondary` is now derived from the brand hue with a mode-dependent lightness,
the way `accent` already was. It was held at a fixed `oklch(0.78 0.12 230)` —
a blue unrelated to any brand colour, and byte-identical in light and dark, so
switching theme appeared to do nothing to anything using the role. Badges,
buttons and any other `secondary` surface will change colour on upgrade.
`destructive`, `success` and `warning` keep their fixed hues on purpose: a
status has to read as that status whatever the brand is.

Also fixes accessibility defects that an axe pass over every story surfaced:
`Progress` and `Slider` exposed ARIA roles with no accessible name, `ToastClose`
rendered a close button with no text, and `CommandSeparator` put a
`role="separator"` inside the `role="listbox"` that ARIA disallows. `Slider`
forwards `aria-label` to each thumb, which is where Radix puts `role="slider"` —
previously the label landed on the root and never reached the control.
