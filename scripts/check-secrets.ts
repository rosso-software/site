/**
 * Post-build: fails if a secret leaked into dist/ (ADR-019).
 *
 * Looks for the secret patterns listed in CLAUDE.md and, when they are
 * available locally (.dev.vars or the environment), for the exact values of
 * RESEND_API_KEY and TURNSTILE_SECRET_KEY. Prints the file and the rule that
 * matched, never the value.
 *
 * The only tolerated match is the public Turnstile site key, by its exact
 * value: the secret key shares its `0x4…` prefix, so the format alone proves
 * nothing. Without PUBLIC_TURNSTILE_SITE_KEY, no `0x4…` match is tolerated.
 *
 * `--dir <path>` scans another folder instead of dist/: used to check the
 * assets downloaded from the published site (Sprint 5 audit).
 *
 * Runs with Node's built-in TypeScript type stripping (Node 24+).
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'

import { loadEnv } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const distDir = path.join(root, 'dist')

const dirFlag = process.argv.indexOf('--dir')
const scanDir =
  dirFlag !== -1 && process.argv[dirFlag + 1] ? path.resolve(process.argv[dirFlag + 1]) : distDir
const scanLabel = scanDir === distDir ? 'dist/' : scanDir

/** Secrets whose exact values are searched for when known locally. */
const SECRET_NAMES = ['RESEND_API_KEY', 'TURNSTILE_SECRET_KEY'] as const

/** Shorter values would match by chance (and are not real keys anyway). */
const MIN_SECRET_LENGTH = 8

const PATTERNS: { name: string; regex: RegExp }[] = [
  { name: 'chave do Resend (re_…)', regex: /\bre_[A-Za-z0-9_]{16,}/g },
  { name: 'chave do Turnstile (0x4…)', regex: /0x4[A-Za-z0-9_-]{20,}/g },
  { name: 'RESEND_API_KEY=…', regex: /RESEND_API_KEY=[^\s"'`]/g },
  { name: 'SECRET_KEY=…', regex: /SECRET_KEY=[^\s"'`]/g },
]

/** Files that can carry text (code, markup, maps, config). Images and fonts are skipped. */
const TEXT_FILE =
  /\.(?:html|js|mjs|cjs|css|json|map|txt|xml|svg|webmanifest)$|\/_headers$|\/_redirects$/

/**
 * `dist/<worker>/.dev.vars` is written by @cloudflare/vite-plugin for
 * `vite preview`. `wrangler deploy` never uploads it and CI never has one.
 */
const isLocalDevVars = (file: string) =>
  path.basename(file) === '.dev.vars' && path.dirname(path.dirname(file)) === distDir

async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true })
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name))
}

async function knownSecretValues(): Promise<{ name: string; value: string }[]> {
  const devVars = await readFile(path.join(root, '.dev.vars'), 'utf8').then(parseEnv, () => ({}))
  const values: { name: string; value: string }[] = []
  for (const name of SECRET_NAMES) {
    const value = (
      process.env[name] ?? (devVars as Record<string, string | undefined>)[name]
    )?.trim()
    if (value && value.length >= MIN_SECRET_LENGTH) values.push({ name, value })
  }
  return values
}

const siteKey = loadEnv('production', root, 'PUBLIC_').PUBLIC_TURNSTILE_SITE_KEY?.trim()
const secrets = await knownSecretValues()
const findings: string[] = []

for (const file of await listFiles(scanDir)) {
  const relative = path.relative(scanDir === distDir ? root : scanDir, file)
  if (isLocalDevVars(file) || !TEXT_FILE.test(`/${relative}`)) continue
  const content = await readFile(file, 'utf8')

  for (const { name, regex } of PATTERNS) {
    const leaks = [...content.matchAll(regex)].filter(([match]) => !siteKey || match !== siteKey)
    if (leaks.length > 0) findings.push(`${relative}: ${name} (${leaks.length}x)`)
  }
  for (const { name, value } of secrets) {
    if (content.includes(value)) findings.push(`${relative}: valor exato de ${name}`)
  }
}

if (findings.length > 0) {
  console.error(`check:secrets: possível segredo em ${scanLabel} (o valor não é exibido):`)
  for (const finding of findings) console.error(`  - ${finding}`)
  process.exit(1)
}

console.log(
  `check:secrets: nenhum segredo em ${scanLabel} (${secrets.length} valor(es) exato(s) conferido(s)` +
    `${siteKey ? ', site key pública tolerada pelo valor exato' : ''})`,
)
