import { describe, expect, it } from 'vitest'
import { MAP_WORDS, NEW_WORDS } from './mapData'
import { KIND_SPOTS, kindOf, togetherness } from './mapKinds'
import { caught, indexOf, mapSize, nearestDots, newWord, placeLabels, PLACE_SIGNS, SIGNPOSTS, toScreen, type Ask, type Label } from './mapLayout'
import { NOTICE } from './mapNotice'

const names = (w: { n: number[] }) => w.n.map((i) => MAP_WORDS[i].w)
const of = (w: string) => names(MAP_WORDS[indexOf(w)] ?? newWord(w))

// The vectors carry the biases of their source text, so the map holds no words for groups of
// people, religions, nationalities, genders, bodies or jobs. This list guards later edits.
const BANNED = (
  'man woman men women boy girl male female he she him her gay lesbian straight trans black white brown yellow asian african ' +
  'american european arab indian chinese mexican german french russian jew jewish muslim christian hindu catholic church ' +
  'mosque temple god mother father wife husband son daughter baby child kid old-man people person nurse doctor engineer ' +
  'teacher maid servant slave secretary boss worker police soldier criminal thief prisoner immigrant foreigner refugee ' +
  'poor rich fat thin ugly pretty beautiful stupid smart crazy sick disabled blind deaf body head face hand leg breast ' +
  'skin blood sex drug gun weapon bomb kill die death war monkey ape rat pork dress skirt veil turban chick bitch cock ass'
).split(' ')

describe('the word map data', () => {
  it('has a few hundred distinct words, with no banned word', () => {
    const all = [...MAP_WORDS, ...NEW_WORDS].map((x) => x.w)
    expect(MAP_WORDS.length).toBeGreaterThan(200)
    expect(MAP_WORDS.length).toBeLessThan(400)
    expect(new Set(all).size).toBe(all.length)
    expect(all.filter((w) => BANNED.includes(w))).toEqual([])
  })
  it('gives every word six neighbors from the map, never itself or a left-off word', () => {
    for (const x of [...MAP_WORDS, ...NEW_WORDS]) {
      expect(x.n, x.w).toHaveLength(6)
      expect(new Set(x.n).size).toBe(6)
      for (const i of x.n) expect(MAP_WORDS[i].w).not.toBe(x.w)
    }
    expect(NEW_WORDS.map((x) => x.w)).toEqual(['puppy', 'cold', 'sell'])
    for (const x of NEW_WORDS) expect(indexOf(x.w)).toBe(-1)
  })
  it('backs what the lesson says', () => {
    expect(of('puppy')[0]).toBe('dog')
    expect(of('cold')).toEqual(expect.arrayContaining(['warm', 'hot']))
    expect(of('sell')[0]).toBe('buy')
    expect(of('big')[0]).toBe('small')
    expect(of('fast')[0]).toBe('slow')
    expect(Object.keys(NOTICE)).toEqual(NEW_WORDS.map((x) => x.w))
    expect([of('orange')[1], of('orange')[3]]).toEqual(['lemon', 'shirt'])
  })
  it('includes signposts and every word the lesson names', () => {
    for (const w of [...SIGNPOSTS, 'walk', 'orange', 'big', 'fast', 'hot', 'buy', 'dog']) expect(indexOf(w), w).toBeGreaterThanOrEqual(0)
  })
})

// 300 px is the map inside a 360 px phone; 720 px is the widest column.
const WIDTHS = [280, 300, 340, 360, 480, 560, 640, 720, 840]
const hit = (a: Label, b: Label) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

function check(asks: Ask[], width: number, what: string) {
  const s = mapSize(width)
  const out = placeLabels(asks, s)
  expect(out.map((l) => l.key), `${what} at ${width}: a label was dropped`).toEqual(asks.map((a) => a.key))
  out.forEach((a, i) => {
    expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= s.width && a.y + a.h <= s.height, `${what} at ${width}: ${a.text} leaves the map`).toBe(true)
    for (const b of out.slice(i + 1)) expect(hit(a, b), `${what} at ${width}: ${a.text} covers ${b.text}`).toBe(false)
  })
}
const ask = (i: number, width: number): Ask => ({ key: String(i), text: MAP_WORDS[i].w, at: toScreen(MAP_WORDS[i], mapSize(width)) })

describe('map labels never overlap', () => {
  it('for the signposts', () => {
    for (const w of WIDTHS) check(SIGNPOSTS.map((s) => ask(indexOf(s), w)), w, 'signposts')
  })
  it('for every picked word with its neighbors', () => {
    for (const w of WIDTHS) MAP_WORDS.forEach((x, i) => check([i, ...x.n].map((j) => ask(j, w)), w, x.w))
  })
  it('for each new word, revealed from anywhere on the map', () => {
    for (const width of WIDTHS) {
      const s = mapSize(width)
      for (const x of NEW_WORDS)
        for (let px = 0; px <= 8; px++)
          for (let py = 0; py <= 8; py++) {
            const at = { x: 8 + (px / 8) * (s.width - 16), y: 8 + (py / 8) * (s.height - 16) }
            const pin = { key: 'pin', text: x.w, at }
            check([pin, ...x.n.map((j) => ask(j, width))], width, `${x.w} revealed`)
            // while placing, a signpost under the ring may be left out, but never covered over
            const out = placeLabels([pin, ...SIGNPOSTS.map((w) => ask(indexOf(w), width))], s)
            expect(out[0].key).toBe('pin')
            expect(out.length).toBeGreaterThanOrEqual(SIGNPOSTS.length - 1)
            out.forEach((a, i) => out.slice(i + 1).forEach((b) => expect(hit(a, b)).toBe(false)))
          }
    }
  })
})

describe('picking by the nearest dot', () => {
  it('finds a word from a tap on or near its dot', () => {
    const s = mapSize(340)
    const i = indexOf('dog')
    const p = toScreen(MAP_WORDS[i], s)
    expect(nearestDots(p, s, 1)).toEqual([i])
  })
  it('counts how many real neighbors a spot catches', () => {
    const s = mapSize(340)
    const spot = toScreen(newWord('puppy'), s)
    expect(caught(spot, newWord('puppy'), s)).toBeGreaterThanOrEqual(3)
    expect(caught({ x: 0, y: 0 }, newWord('puppy'), s)).toBeLessThanOrEqual(6)
  })
})

describe('the kinds that color the map', () => {
  it('gives every word one of the kinds', () => {
    for (const w of MAP_WORDS) expect(kindOf(w.g), w.w).toBeDefined()
  })
  it('gathers the way the lesson says', () => {
    for (const id of ['animals', 'food', 'weather']) expect(togetherness(id), id).toBeGreaterThan(0.75)
    expect(togetherness('describing')).toBeLessThan(0.4)
    for (const id of ['places', 'things']) expect(togetherness(id), id).toBeLessThan(0.75)
  })
  it('names every kind on the colored map, at every width', () => {
    for (const w of WIDTHS) {
      const asks = KIND_SPOTS.map((s) => ({ ...ask(s.word, w), text: s.kind.name }))
      check(asks, w, 'kinds')
    }
  })
  it('keeps the kind names and steering words apart while a word is placed', () => {
    for (const w of WIDTHS) {
      const asks = [...KIND_SPOTS.map((s) => ({ ...ask(s.word, w), key: `kind${s.word}`, text: s.kind.name })), ...PLACE_SIGNS.map((x) => ({ ...ask(indexOf(x), w), key: `sign${x}` }))]
      check(asks, w, 'placing')
    }
  })
})
