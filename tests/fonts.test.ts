import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { convert } from 'fontverter'
import { Blob, Face } from 'harfbuzzjs'
import { describe, expect, it } from 'vitest'

/**
 * The Inter files are cut down by scripts/subset-fonts.ts (ADR-018). These
 * checks catch a subset that lost characters used in pt-BR or the axes the
 * design relies on.
 */
const CONTROL = 'ação, coração, está, você, à, ü, —, “ ”, R$, →'
/** Letters from Latin Extended-A, also required (names, loanwords). */
const LATIN_EXTENDED_A = 'ĀāĂăĄąĆćČčĎďĘęĚěŁłŃńŇňŐőŒœŘřŚśŠšŤťŮůŰűŹźŻżŽž'
/** Other characters the site text uses or may use. */
const EXTRAS = 'ÇçÃãÕõÁÉÍÓÚÂÊÔÀÜ ×·…–‘’€™←↑↓0123456789'

async function loadFace(name: string): Promise<Face> {
  const file = fileURLToPath(new URL(`../src/assets/fonts/${name}`, import.meta.url))
  const sfnt = await convert(await readFile(file), 'sfnt')
  return new Face(new Blob(sfnt))
}

const missingCharacters = (face: Face, text: string) => {
  const unicodes = new Set(face.collectUnicodes())
  return [...new Set(text)].filter((char) => !unicodes.has(char.codePointAt(0) ?? 0))
}

describe.each(['inter-latin-normal.woff2', 'inter-latin-italic-display.woff2'])('%s', (name) => {
  it('has every glyph of the pt-BR control string', async () => {
    expect(missingCharacters(await loadFace(name), CONTROL)).toEqual([])
  })

  it('covers Latin Extended-A and the other characters in use', async () => {
    expect(missingCharacters(await loadFace(name), LATIN_EXTENDED_A + EXTRAS)).toEqual([])
  })
})

describe('axes', () => {
  it('keeps the whole optical size axis and weights 400–500 in the normal file', async () => {
    const axes = (await loadFace('inter-latin-normal.woff2')).getAxisInfos()
    expect(axes.opsz).toMatchObject({ min: 14, max: 32 })
    expect(axes.wght).toMatchObject({ min: 400, max: 500 })
  })

  it('ships the italic as a static instance (display size, weight 500)', async () => {
    expect((await loadFace('inter-latin-italic-display.woff2')).getAxisInfos()).toEqual({})
  })
})
