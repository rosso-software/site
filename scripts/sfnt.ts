/**
 * Minimal SFNT (TrueType/OpenType) table writer, used by subset-fonts.ts to
 * add tables that the subsetter cannot create.
 */

type Table = { tag: string; data: Buffer }

const checksum = (data: Buffer): number => {
  const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)])
  let sum = 0
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0
  return sum
}

function readTables(font: Buffer): { version: number; tables: Table[] } {
  const count = font.readUInt16BE(4)
  const tables: Table[] = []
  for (let i = 0; i < count; i++) {
    const record = 12 + i * 16
    const offset = font.readUInt32BE(record + 8)
    const length = font.readUInt32BE(record + 12)
    tables.push({
      tag: font.toString('latin1', record, record + 4),
      data: Buffer.from(font.subarray(offset, offset + length)),
    })
  }
  return { version: font.readUInt32BE(0), tables }
}

/**
 * Returns a copy of `font` with `extra` tables added (or replaced), table
 * directory sorted, offsets aligned and checksums (including
 * `head.checkSumAdjustment`) recomputed, as the OpenType spec requires.
 */
export function withTables(font: Buffer, extra: Record<string, Buffer>): Buffer {
  const { version, tables } = readTables(font)
  const byTag = new Map(tables.map((table) => [table.tag, table.data]))
  for (const [tag, data] of Object.entries(extra)) byTag.set(tag, data)

  const head = byTag.get('head')
  if (!head) throw new Error('sfnt: missing head table')
  head.writeUInt32BE(0, 8) // checkSumAdjustment is computed over the whole font below

  const sorted = [...byTag.entries()].sort(([a], [b]) => (a < b ? -1 : 1))
  const count = sorted.length
  const entrySelector = Math.floor(Math.log2(count))
  const searchRange = 2 ** entrySelector * 16

  const header = Buffer.alloc(12 + count * 16)
  header.writeUInt32BE(version, 0)
  header.writeUInt16BE(count, 4)
  header.writeUInt16BE(searchRange, 6)
  header.writeUInt16BE(entrySelector, 8)
  header.writeUInt16BE(count * 16 - searchRange, 10)

  const bodies: Buffer[] = []
  let offset = header.length
  sorted.forEach(([tag, data], i) => {
    const record = 12 + i * 16
    header.write(tag, record, 'latin1')
    header.writeUInt32BE(checksum(data), record + 4)
    header.writeUInt32BE(offset, record + 8)
    header.writeUInt32BE(data.length, record + 12)
    const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)])
    bodies.push(padded)
    offset += padded.length
  })

  const output = Buffer.concat([header, ...bodies])
  const headOffset = header.readUInt32BE(12 + sorted.findIndex(([tag]) => tag === 'head') * 16 + 8)
  output.writeUInt32BE((0xb1b0afba - checksum(output)) >>> 0, headOffset + 8)
  return output
}
