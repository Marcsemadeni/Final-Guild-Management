// Checks that every text/background token pair in src/index.css meets WCAG AA (4.5:1).
// Run: npm run check:contrast. Exits 1 if any pair fails or a token is missing.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const MIN = 4.5

// [foreground, background]: token names without the --color- prefix, or a literal hex.
const PAIRS = [
  ['ink', 'parchment-light'],
  ['ink-muted', 'parchment-light'],
  ['ink', 'parchment'],
  ['ink-muted', 'parchment'],
  ['ink-muted', 'parchment-dark'],
  ['leather', 'parchment-light'],
  ['leather', 'parchment'],
  ['parchment', 'leather'],
  ['parchment', 'leather-dark'],
  ['at-risk', 'parchment-light'],
  ['#ffffff', 'at-risk'],
  ['ink', 'gilt'],
  ['ink', 'gilt-light'],
  ['success', 'parchment-light'],
]

const css = readFileSync(fileURLToPath(new URL('../src/index.css', import.meta.url)), 'utf8')
const root = css.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? ''
const tokens = Object.fromEntries([...root.matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]))

const resolve = (name) => (name.startsWith('#') ? name : tokens[name])

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

let failed = 0
for (const [fg, bg] of PAIRS) {
  const f = resolve(fg)
  const b = resolve(bg)
  if (!f || !b) {
    failed++
    console.log(`FAIL  ${fg} on ${bg}: missing token ${!f ? fg : bg}`)
    continue
  }
  const r = ratio(f, b)
  const ok = r >= MIN
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${fg} on ${bg}: ${r.toFixed(2)}:1`)
}

console.log(failed ? `\n${failed} pair(s) below ${MIN}:1 or missing.` : `\nAll ${PAIRS.length} pairs pass ${MIN}:1.`)
process.exit(failed ? 1 : 0)
