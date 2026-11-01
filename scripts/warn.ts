/**
 * Boxed multi-line warning for build logs: easy to spot in the Workers Builds
 * output, where plain lines get lost among the bundle report.
 */
export function boxedWarning(lines: string[]): string {
  const width = Math.max(...lines.map((line) => line.length))
  const border = `+${'-'.repeat(width + 2)}+`
  return ['', border, ...lines.map((line) => `| ${line.padEnd(width)} |`), border, ''].join('\n')
}
