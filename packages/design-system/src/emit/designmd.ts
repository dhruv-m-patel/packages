import type { ThemeMode, TokenSet } from '../types';
import { roleOrder } from '../tokens/roles';

/**
 * Generates a DESIGN.md document from a `TokenSet`.
 *
 * One-way by design. The format is a lossy view of this package's tokens —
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
  /**
   * The version of the system this document describes.
   *
   * Read from the `package.json` beside the document by the CLI and by the
   * generators in this repository, so it tracks the published version instead
   * of a hand-maintained string. Defaults to `alpha` only when nothing supplies
   * one.
   */
  version?: string;
  /**
   * Sections this document deliberately leaves out, with the reason.
   *
   * Defaults to the reasons that hold for this package. An application that
   * generates its own document should state its own: the defaults talk about
   * what "the package" ships, which reads as nonsense in an app's document.
   */
  omitted?: readonly { section: string; reason: string }[];
  /**
   * Other documents that describe the same system, as `[label, path]` pairs.
   *
   * An application that ships more than one palette generates one document per
   * palette, and this is how the entry document points at them. The format has
   * no cross-reference of its own, so they are listed as plain links.
   */
  related?: readonly { label: string; path: string }[];
}

const DEFAULT_OMITTED = [
  {
    section: 'typography',
    reason:
      'The package ships one font family and no type scale; applications own their scale.',
  },
  {
    section: 'spacing',
    reason:
      'Spacing is left to the consuming framework; this package owns colour, shape and motion.',
  },
  {
    section: 'components',
    reason:
      'No component token tier — at ~41 components the tier costs more than it returns.',
  },
] as const;

/**
 * Quotes a YAML scalar so `: ` inside it stays literal. Single quotes to match
 * the repo's Prettier config — this file is generated and checked in, and
 * `ds diff` compares it byte-for-byte, so it has to come out already formatted.
 * In single-quoted YAML a quote escapes by doubling; nothing else does.
 */
function yamlScalar(value: string): string {
  // Prettier reformats a single-quoted YAML scalar containing an apostrophe to
  // double quotes, which would put every generated document permanently out of
  // date against its own drift check. Match that choice here instead.
  if (value.includes("'") && !value.includes('"')) {
    return `"${value}"`;
  }
  return `'${value.replace(/'/g, "''")}'`;
}

function colorGroup(set: TokenSet, mode: ThemeMode, indent: string): string[] {
  return roleOrder.map(
    (role) => `${indent}${role}: '${set.roles[mode][role]}'`
  );
}

export function emitDesignMd(set: TokenSet, options: DesignMdOptions): string {
  const { radius, duration, ease, font } = set.dimensions;
  const omitted = options.omitted ?? DEFAULT_OMITTED;
  const related = options.related ?? [];

  return `---
version: ${yamlScalar(options.version ?? 'alpha')}
name: ${yamlScalar(options.name)}
description: ${yamlScalar(options.description)}
omitted:
${omitted
  .map(
    (entry) =>
      `  - section: ${entry.section}\n    reason: ${yamlScalar(entry.reason)}`
  )
  .join('\n')}
---

# ${options.name}

## Overview

${options.description}
${
  related.length > 0
    ? `
This system ships more than one palette. Each has its own document, generated
from its own token set:

${related.map((entry) => `- [${entry.label}](${entry.path})`).join('\n')}
`
    : ''
}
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
