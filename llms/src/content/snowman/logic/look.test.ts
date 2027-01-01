import { describe, expect, it } from 'vitest'
import { BANK_MIX } from './bankData'
import { ANSWER, ASKED, LOOK_WORDS, LOOKS, mixed, SENTENCES_5 } from './look'

describe('the hand-made shares', () => {
  it('give every word a row that adds to 100 and never looks ahead', () => {
    expect(LOOKS).toHaveLength(LOOK_WORDS.length)
    LOOKS.forEach((row, i) => {
      expect(Object.values(row).reduce((a, b) => a + b, 0), LOOK_WORDS[i]).toBe(100)
      for (const j of Object.keys(row)) expect(Number(j), LOOK_WORDS[i]).toBeLessThanOrEqual(i)
    })
  })
  it('make "he" take most from "dog", as the lesson says', () => {
    const row = LOOKS[LOOK_WORDS.indexOf('he')]
    expect(row[LOOK_WORDS.indexOf('dog')]).toBeGreaterThan(50)
  })
})

describe('the guess', () => {
  it('asks about "he", and the answer is where it takes the most', () => {
    expect(LOOK_WORDS[ASKED]).toBe('he')
    expect(LOOK_WORDS[ANSWER]).toBe('dog')
    expect(LOOKS[ASKED][ANSWER]).toBe(Math.max(...Object.values(LOOKS[ASKED])))
  })
})

describe('mixing real word numbers', () => {
  const [riverFirst, moneyFirst, riverAfter] = SENTENCES_5
  const money = ['banking', 'credit', 'financial', 'investment', 'funds', 'cash', 'fund', 'bankers', 'lending']
  const water = ['tributary', 'valley', 'creek', 'flows', 'basin', 'confluence', 'estuary', 'tributaries']

  it('starts plain "bank" on the money side, as the lesson says', () => {
    const plain = mixed(riverFirst, 0)
    expect(plain.money).toBeGreaterThan(plain.river + 0.1)
    expect(plain.near.filter((w) => money.includes(w)).length).toBeGreaterThanOrEqual(4)
    expect(plain.near.filter((w) => water.includes(w))).toEqual([])
  })
  it('keeps money words around at a small share of "river", and hands over to river words after half', () => {
    expect(mixed(riverFirst, 20).near.filter((w) => money.includes(w)).length).toBeGreaterThanOrEqual(3)
    expect(mixed(riverFirst, 70).near.filter((w) => water.includes(w)).length).toBeGreaterThanOrEqual(4)
    expect(mixed(riverFirst, 70).river).toBeGreaterThan(mixed(riverFirst, 70).money)
  })
  it('moves further into money with "money"', () => {
    expect(mixed(moneyFirst, 50).near.slice(0, 2)).toEqual(['funds', 'cash'])
  })
  it('cannot use a clue that comes after "bank"', () => {
    expect(mixed(riverAfter, 80)).toEqual(mixed(riverAfter, 0))
  })
  it('has every step for both clues', () => {
    for (const rows of Object.values(BANK_MIX)) {
      expect(rows.map((r) => r.share)).toEqual([0, 10, 20, 30, 40, 50, 60, 70, 80])
      for (const r of rows) expect(new Set(r.near).size).toBe(6)
    }
  })
})
