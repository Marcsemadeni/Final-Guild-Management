/**
 * Reads a theme color token (defined in src/index.css) as a plain color string.
 * Recharts writes colors into SVG attributes, which can't use var(), so charts
 * look up the current value instead of hard-coding it.
 */
export type ThemeColorToken =
  | 'ink'
  | 'ink-muted'
  | 'leather'
  | 'parchment'
  | 'parchment-dark'
  | 'at-risk'
  | 'chart-ordinary'
  | 'chart-epic'

export function themeColor(token: ThemeColorToken) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${token}`).trim()
}
