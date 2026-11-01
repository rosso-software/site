/**
 * Generates the Inter files served by the site (`src/assets/fonts/`), cut
 * down to what the design uses (ADR-018, Sprint 5b). Not part of the build:
 * the output is committed. Run it again (`npm run fonts`) whenever
 * `inter-ui` is updated or the design starts using another weight, style or
 * OpenType feature.
 *
 * - Characters: Basic Latin, Latin-1 Supplement, Latin Extended-A, general
 *   punctuation, €, ™, arrows and a few marks (see `UNICODE_RANGES`), so any
 *   pt-BR text (and names with Ext-A letters) renders in Inter.
 * - Normal: variable, `opsz` kept whole (text cut at small sizes, "Inter
 *   Display" at 32px and up), `wght` limited to 400–500 (`font-normal` and
 *   `font-medium`, the only weights in use).
 * - Italic: static instance at opsz 32 and weight 500, the hero h1 highlight
 *   (always larger than 32px). Italic anywhere else, or other weights, would be
 *   synthesized by the browser.
 * - OpenType features: only the ones browsers apply by default, plus `tnum`
 *   (`tabular-nums`).
 *
 * - `gasp` + `prep`: the release files are unhinted and ship without them.
 *   Without these tables FreeType (Chrome on Linux/Android) renders small
 *   text with different spacing; with them the output renders exactly like
 *   the Fontsource/Google Fonts build of the same version (same fix as
 *   gftools `fix-unhinted`).
 *
 * Source: `inter-ui` (official Inter 4.1 release files, OFL). The Fontsource
 * files are split by subset and miss some of these characters (e.g. `→`).
 *
 * Runs with Node's built-in TypeScript type stripping (Node 24+).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { convert } from 'fontverter'
import subsetFont from 'subset-font'

import { withTables } from './sfnt.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const sourceDir = path.join(root, 'node_modules/inter-ui/variable')
const outDir = path.join(root, 'src/assets/fonts')

/** Characters kept in both files (listed in ADR-018). */
const UNICODE_RANGES: readonly [number, number][] = [
  [0x0020, 0x007e], // Basic Latin
  [0x00a0, 0x00ff], // Latin-1 Supplement (á, ç, ã, õ, ü, ×, ·…)
  [0x0100, 0x017f], // Latin Extended-A
  [0x02bb, 0x02bc], // modifier apostrophes
  [0x02c6, 0x02c6],
  [0x02da, 0x02da],
  [0x02dc, 0x02dc],
  [0x0300, 0x0304], // combining accents (decomposed text)
  [0x0308, 0x0308],
  [0x0327, 0x0327], // combining cedilla
  [0x2000, 0x206f], // general punctuation (—, “ ”, …, thin spaces)
  [0x20ac, 0x20ac], // €
  [0x2122, 0x2122], // ™
  [0x2190, 0x2193], // ← ↑ → ↓
  [0x2212, 0x2212], // minus
  [0xfeff, 0xfeff],
  [0xfffd, 0xfffd],
]

/** Default browser shaping features, plus `tnum` for `tabular-nums`. */
const FEATURES = [
  'ccmp',
  'locl',
  'rvrn',
  'rlig',
  'liga',
  'clig',
  'calt',
  'kern',
  'mark',
  'mkmk',
  'tnum',
]

/**
 * Smoothing and symmetric grid-fitting at every size, plus a `prep` program
 * that only sets dropout control: what gftools `fix-unhinted` adds to
 * unhinted fonts (byte-identical to the Fontsource files).
 */
const UNHINTED_TABLES = {
  gasp: Buffer.from('00010001ffff000f', 'hex'),
  prep: Buffer.from('b801ff85b0048d', 'hex'),
}

type FontJob = {
  source: string
  output: string
  variationAxes: Record<string, number | { min: number; max: number }>
}

const JOBS: FontJob[] = [
  {
    source: 'InterVariable.woff2',
    output: 'inter-latin-normal.woff2',
    variationAxes: { wght: { min: 400, max: 500 } },
  },
  {
    source: 'InterVariable-Italic.woff2',
    output: 'inter-latin-italic-display.woff2',
    variationAxes: { wght: 500, opsz: 32 },
  },
]

const text = UNICODE_RANGES.flatMap(([start, end]) =>
  Array.from({ length: end - start + 1 }, (_, i) => String.fromCodePoint(start + i)),
).join('')

await mkdir(outDir, { recursive: true })
for (const job of JOBS) {
  const source = await readFile(path.join(sourceDir, job.source))
  const subset = await subsetFont(source, text, {
    targetFormat: 'sfnt',
    keepFeatures: FEATURES,
    variationAxes: job.variationAxes,
  })
  const output = await convert(withTables(subset, UNHINTED_TABLES), 'woff2')
  await writeFile(path.join(outDir, job.output), output)
  console.log(
    `subset-fonts: ${job.output} (${(output.length / 1024).toFixed(1)} KB, from ${(source.length / 1024).toFixed(0)} KB)`,
  )
}
