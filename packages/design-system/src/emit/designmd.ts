import type { ThemeMode, TokenSet } from '../types';
import { roleOrder } from '../tokens/roles';

/**
 * Generates a DESIGN.md document from a `TokenSet`.
 *
 * One-way by design (D8). The format is a lossy view of this package's tokens —
 * it has no notion of the three-state mode handling, and its exporters collapse
 * OKLCH to sRGB hex — so it is written for agents and humans to read and for
 * `design.md lint` to check, never parsed back as a source of truth.
 *
 * Light and dark are emitted as token *groups* (`colors.light.primary`), which
 * the format flattens to dot paths. That recovers a mode split the format does
 * not otherwise model.
 */
export interface DesignMdOptions {
  name: string;
  description: string;
}

/**
 * Quotes a YAML scalar so `: ` inside it stays literal. Single quotes to match
 * the repo's Prettier config — this file is generated and checked in, and
 * `ds diff` compares it byte-for-byte, so it has to come out already formatted.
 * In single-quoted YAML a quote escapes by doubling; nothing else does.
 */
function yamlScalar(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function colorGroup(set: TokenSet, mode: ThemeMode, indent: string): string[] {
  return roleOrder.map(
    (role) => `${indent}${role}: '${set.roles[mode][role]}'`
  );
}

export function emitDesignMd(set: TokenSet, options: DesignMdOptions): string {
  const { radius, duration, ease, font } = set.dimensions;

  return `---
version: alpha
name: ${yamlScalar(options.name)}
description: ${yamlScalar(options.description)}
omitted:
  - section: typography
    reason: 'The package ships one font family and no type scale; applications own their scale.'
  - section: spacing
    reason: 'Spacing is left to the consuming framework; this package owns colour, shape and motion.'
  - section: components
    reason: 'No component token tier — at ~41 components the tier costs more than it returns (D4).'
---

# ${options.name}

## Overview

${options.description}

Every colour is authored in OKLCH and stays there: values are never round-tripped
through sRGB hex, because parts of this palette sit outside the sRGB gamut and a
hex round-trip would silently change the design.

Light is the unconditional default, dark follows the operating system, and
\`[data-theme]\` overrides both. Because all three states live in the stylesheet,
the first paint is already correct and no render-blocking script is needed.

Foreground and background pairs are generated rather than chosen: every pair
clears WCAG 2.x 4.5:1 and every focus ring clears 3:1, enforced at build time.

## Colors

Roles name a job, never a colour, so \`primary\` can change hue without a rename.
The two groups below are the same roles resolved for each mode.

\`\`\`yaml
colors:
  light:
${colorGroup(set, 'light', '    ').join('\n')}
  dark:
${colorGroup(set, 'dark', '    ').join('\n')}
\`\`\`

## Shapes

A four-step radius scale. \`md\` is the default for controls, \`lg\` for surfaces.

\`\`\`yaml
rounded:
${Object.entries(radius)
  .map(([step, value]) => `  ${step}: '${value}'`)
  .join('\n')}
\`\`\`

## Motion & Micro-interaction

Durations are short by intent. Every one collapses to \`0ms\` under
\`prefers-reduced-motion: reduce\`, so motion is an enhancement rather than a
requirement.

\`\`\`yaml
motion:
  fast:
    duration: '${duration.fast}'
    timingFunction: '${ease.standard}'
  normal:
    duration: '${duration.normal}'
    timingFunction: '${ease.standard}'
  slow:
    duration: '${duration.slow}'
    timingFunction: '${ease.emphasized}'
\`\`\`

## Voice & Content Strategy

Type is set in ${font.sans.split(',')[0].replace(/'/g, '')} where available, falling back to the
platform UI stack. Status is never carried by colour alone — under
\`forced-colors: active\` the palette hands control to the user's own theme, so an
icon or a word has to say what a colour implies.

## Do's and Don'ts

- Do override roles, not primitives. A role is the public API; a ramp step is not.
- Do let the contrast gate fail a build. A palette that cannot meet the floor is a
  defect, not a judgement call.
- Don't hardcode a colour in a component. Every value here is reachable as a CSS
  custom property.
- Don't parse this file back into tokens. It is generated from them.
`;
}
