export type {
  DimensionTokens,
  OklchChannels,
  OklchColor,
  Primitive,
  PrimitiveGroup,
  PrimitiveScale,
  PrimitiveTokens,
  ColorPalette,
  RoleName,
  RoleTokens,
  ScaleStep,
  ThemeMode,
  TokenSet,
} from './types';
export { isOklchColor, parseOklch } from './types';

export {
  flattenPrimitives,
  primitives,
  resolvePrimitive,
} from './tokens/primitives';
export { dimensions } from './tokens/dimensions';
export {
  DEFAULT_BRAND,
  defaultTokenSet,
  legacyTokenSet,
  resolveRoles,
  roleOrder,
  roleRefs,
} from './tokens/roles';

export { emitBaseCss, emitSemanticCss } from './emit/css';
export type { SemanticCssOptions } from './emit/css';
export { emitPreflightCss } from './emit/preflight.css';
export { emitTailwindCss } from './emit/tailwind';
export { emitDtcgTokens } from './emit/dtcg';
export { emitDesignMd } from './emit/designmd';
export type { DesignMdOptions } from './emit/designmd';
export type { DtcgGroup, DtcgToken } from './emit/dtcg';

export {
  NON_TEXT_CONTRAST_MIN,
  TEXT_CONTRAST_MIN,
  contrastRatio,
  describeFailures,
  meetsNonTextContrast,
  meetsTextContrast,
} from './generate/contrast';
export type { ContrastFailure } from './generate/contrast';
export {
  generateGreyScale,
  generateScale,
  greyRamp,
  scaleSteps,
  toSrgbGamut,
} from './generate/scale';
export type { GeneratedScale } from './generate/scale';
export {
  CONTRAST_PAIRS,
  NON_TEXT_PAIRS,
  UNGATED_BOUNDARY_PAIRS,
  findContrastFailures,
  findNonTextFailures,
  generateTheme,
  pickForeground,
  pickMutedForeground,
} from './generate/theme';
export type { GenerateThemeOptions } from './generate/theme';
export { defineTheme } from './define-theme';
// `./node` is deliberately NOT re-exported here: it imports `node:fs`, and this
// barrel must stay importable from browser code.
export type { DefineThemeOptions, TokenFile } from './define-theme';
export {
  FORCED_COLORS_ROLES,
  emitForcedColors,
  emitReducedMotion,
} from './emit/css';
