import { describe, expect, it } from 'vitest'
import { BYTES, chunks, clusters, glue, makeEncoder, pieceBytes, topPair } from './piecesBpe'
import { BOX_SIZE, encode, split, visible } from './piecesReal'
import { MERGES } from './piecesTable'
import { boxSize, cut, LETTERS, listLength, STEPS, TOY_WORDS, UNSEEN } from './piecesToy'

const texts = (s: string) => split(s).map((p) => p.text)

describe('byte-pair encoding', () => {
  it('finds the most frequent pair and glues it from left to right', () => {
    expect(topPair([{ syms: ['a', 'b', 'c'], n: 2 }, { syms: ['b', 'c'], n: 1 }])).toEqual({ a: 'b', b: 'c', count: 3 })
    expect(glue(['a', 'a', 'a'], 'a', 'a', 'aa')).toEqual(['aa', 'a'])
    expect(topPair([{ syms: ['a'], n: 9 }])).toBeUndefined()
  })
  it('keeps every character when splitting into words', () => {
    const s = "  I don't  know…\n¿Qué? 42 👨‍👩‍👧 "
    expect(chunks(s).join('')).toBe(s)
  })
  it('falls back to bytes with an empty table', () => {
    const ids = makeEncoder([])('é')
    expect(ids).toEqual([195, 169])
    expect(clusters(ids, pieceBytes([]))).toEqual([{ text: 'é', ids }])
  })
})

describe('the trained table', () => {
  it('only glues pieces that already exist', () => {
    MERGES.forEach(([a, b], i) => expect(Math.max(a, b)).toBeLessThan(BYTES + i))
    expect(BOX_SIZE).toBe(BYTES + MERGES.length)
    expect(MERGES.length).toBeLessThanOrEqual(3000)
  })
  it('puts any text back together, whatever it is', () => {
    for (const s of ['', ' ', 'Καλημέρα', '🎉👨‍👩‍👧', '日本語', 'a\tb\n\nc', 'x'.repeat(300), '\u0000﻿​é', 'I don’t know'])
      expect(texts(s).join('')).toBe(s)
  })
  it('holds no slur as a piece', () => {
    const slurs = /^(nigg|negro|fag|kike|spic|chink|retard|whore|slut|cunt|fuck|shit)/
    const pieces = pieceBytes(MERGES).map((b) => new TextDecoder().decode(new Uint8Array(b)).trim().toLowerCase())
    expect(pieces.filter((p) => slurs.test(p))).toEqual([])
  })
  it('replaces a broken half of an emoji and does not crash', () => {
    expect(texts('\ud83c').join('')).toBe('�')
  })
})

describe('what lesson 2 says about the small box', () => {
  it('keeps "the" and " dog" whole and cuts "puppy", bare "dog" and "internet"', () => {
    expect(texts(' the')).toEqual([' the'])
    expect(texts(' dog')).toEqual([' dog'])
    expect(texts(' cat')).toEqual([' cat'])
    expect(texts(' puppy').length).toBeGreaterThan(1)
    expect(texts('dog').length).toBeGreaterThan(1)
    expect(texts(' internet').length).toBeGreaterThan(1)
    expect(texts(' Elizabeth')).toEqual([' Elizabeth'])
    expect(texts(' Scarecrow')).toEqual([' Scarecrow'])
    expect(encode(' Dog')).not.toEqual(encode(' dog'))
  })
  it('shows the model no single letters for "strawberry"', () => {
    expect(texts(' strawberry').every((p) => p.trim().length > 1)).toBe(true)
  })
  it('cuts the Greek example into more pieces than it has characters', () => {
    expect(encode('Καλημέρα').length).toBeGreaterThan([...'Καλημέρα'].length)
    expect(encode('The puppy was eating strawberries.').length).toBeLessThan('The puppy was eating strawberries.'.length)
  })
  it('stores a Greek letter in two bytes and an emoji in four', () => {
    expect(new TextEncoder().encode('κ')).toHaveLength(2)
    expect(new TextEncoder().encode('🎉')).toHaveLength(4)
  })
  it('makes spaces and invisible characters visible', () => {
    expect(visible(' a\n‍')).toBe('␣a↵◌')
  })
})

describe('what lesson 2 says about the glue toy', () => {
  const end = STEPS.length
  it('uses ten words, and new words made of the same letters', () => {
    expect(TOY_WORDS).toHaveLength(10)
    for (const w of UNSEEN) {
      expect(TOY_WORDS.map(([x]) => x)).not.toContain(w)
      for (const c of w) expect(LETTERS).toContain(c)
    }
  })
  it('makes "alk" and "ing" early and builds "stalking" from s and a list word', () => {
    const made = STEPS.slice(0, 6).map((s) => s.a + s.b)
    expect(made).toContain('alk')
    expect(made).toContain('ing')
    expect(cut('stalking', end)).toEqual(['s', 'talking'])
  })
  it('leaves "stumped" mostly single letters', () => {
    expect(cut('stumped', end).filter((p) => p.length === 1).length).toBeGreaterThan(cut('stumped', end).length / 2)
  })
  it('grows the box by one a step and shortens the list every step', () => {
    expect(boxSize(end)).toBe(LETTERS.length + end)
    for (let k = 1; k <= end; k++) expect(listLength(k)).toBeLessThan(listLength(k - 1))
  })
})

describe('the first example', () => {
  it('is made of words that all stay whole, as the lesson says', () => {
    const parts = split('The little dog ran to the door.')
    expect(parts.map((p) => p.text)).toEqual(['The', ' little', ' dog', ' ran', ' to', ' the', ' door', '.'])
    expect(parts.every((p) => p.ids.length === 1)).toBe(true)
  })
})

