---
version: '1.0.1'
name: 'web-app'
description: 'A boilerplate single-page SSR web app wiring together every @dhruv-m-patel package in this monorepo. Ships 3 brand palettes, switchable at runtime; this document describes the default.'
omitted:
  - section: typography
    reason: 'This app uses the one font family the design system ships and sets its own sizes with Tailwind.'
  - section: spacing
    reason: "Spacing comes from Tailwind's own scale, not from app tokens."
  - section: components
    reason: 'Components come from @dhruv-m-patel/react-components and carry no app-level token tier.'
---

# web-app

## Overview

A boilerplate single-page SSR web app wiring together every @dhruv-m-patel package in this monorepo. Ships 3 brand palettes, switchable at runtime; this document describes the default.

This system ships more than one palette. Each has its own document, generated
from its own token set:

- [Ocean — A cooler, cyan-leaning brand hue.](docs/design/ocean.md)
- [Sunset — A warm, orange-leaning brand hue.](docs/design/sunset.md)

Every colour is authored in OKLCH and stays there: values are never round-tripped
through sRGB hex, because parts of this palette sit outside the sRGB gamut and a
hex round-trip would silently change the design.

Light is the unconditional default, dark follows the operating system, and
`[data-theme]` overrides both. Because all three states live in the stylesheet,
the first paint is already correct and no render-blocking script is needed.

Foreground and background pairs are generated rather than chosen: every pair
clears WCAG 2.x 4.5:1 and every focus ring clears 3:1, enforced at build time.

## Colors

Roles name a job, never a colour, so `primary` can change hue without a rename.
The two groups below are the same roles resolved for each mode.

```yaml
colors:
  light:
    background: 'oklch(0.985 0.002 250)'
    foreground: 'oklch(0.175 0.015 250)'
    card: 'oklch(1 0 0)'
    card-foreground: 'oklch(0.175 0.015 250)'
    popover: 'oklch(1 0 0)'
    popover-foreground: 'oklch(0.175 0.015 250)'
    primary: 'oklch(0.545 0.19 292)'
    primary-foreground: 'oklch(0.985 0 0)'
    secondary: 'oklch(0.93 0.0364 292)'
    secondary-foreground: 'oklch(0.175 0.015 250)'
    muted: 'oklch(0.965 0.002 250)'
    muted-foreground: 'oklch(0.506 0.015 250)'
    accent: 'oklch(0.955 0.0232 292)'
    accent-foreground: 'oklch(0.175 0.015 250)'
    destructive: 'oklch(0.545 0.22 25)'
    destructive-foreground: 'oklch(0.985 0 0)'
    success: 'oklch(0.46 0.1136 155)'
    success-foreground: 'oklch(0.985 0 0)'
    warning: 'oklch(0.82 0.15 85)'
    warning-foreground: 'oklch(0.175 0.015 250)'
    border: 'oklch(0.905 0.005 250)'
    input: 'oklch(0.905 0.005 250)'
    ring: 'oklch(0.592 0.19 292)'
  dark:
    background: 'oklch(0.175 0.015 250)'
    foreground: 'oklch(0.965 0.002 250)'
    card: 'oklch(0.26 0.015 250)'
    card-foreground: 'oklch(0.965 0.002 250)'
    popover: 'oklch(0.26 0.015 250)'
    popover-foreground: 'oklch(0.965 0.002 250)'
    primary: 'oklch(0.545 0.19 292)'
    primary-foreground: 'oklch(0.985 0 0)'
    secondary: 'oklch(0.38 0.15 292)'
    secondary-foreground: 'oklch(0.965 0.002 250)'
    muted: 'oklch(0.35 0.015 250)'
    muted-foreground: 'oklch(0.82 0.01 250)'
    accent: 'oklch(0.3 0.12 292)'
    accent-foreground: 'oklch(0.965 0.002 250)'
    destructive: 'oklch(0.545 0.22 25)'
    destructive-foreground: 'oklch(0.985 0 0)'
    success: 'oklch(0.46 0.1136 155)'
    success-foreground: 'oklch(0.985 0 0)'
    warning: 'oklch(0.82 0.15 85)'
    warning-foreground: 'oklch(0.175 0.015 250)'
    border: 'oklch(0.35 0.015 250)'
    input: 'oklch(0.35 0.015 250)'
    ring: 'oklch(0.7 0.15 292)'
```

## Shapes

A four-step radius scale. `md` is the default for controls, `lg` for surfaces.

```yaml
rounded:
  sm: '0.25rem'
  md: '0.375rem'
  lg: '0.5rem'
  xl: '0.75rem'
```

## Motion & Micro-interaction

Durations are short by intent. Every one collapses to `0ms` under
`prefers-reduced-motion: reduce`, so motion is an enhancement rather than a
requirement.

```yaml
motion:
  fast:
    duration: '120ms'
    timingFunction: 'cubic-bezier(0.2, 0, 0, 1)'
  normal:
    duration: '200ms'
    timingFunction: 'cubic-bezier(0.2, 0, 0, 1)'
  slow:
    duration: '320ms'
    timingFunction: 'cubic-bezier(0.3, 0, 0, 1)'
```

## Voice & Content Strategy

Type is set in Inter where available, falling back to the
platform UI stack. Status is never carried by colour alone — under
`forced-colors: active` the palette hands control to the user's own theme, so an
icon or a word has to say what a colour implies.

## Do's and Don'ts

- Do override roles, not primitives. A role is the public API; a ramp step is not.
- Do let the contrast gate fail a build. A palette that cannot meet the floor is a
  defect, not a judgement call.
- Don't hardcode a colour in a component. Every value here is reachable as a CSS
  custom property.
- Don't parse this file back into tokens. It is generated from them.
