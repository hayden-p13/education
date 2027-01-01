import { describe, expect, it } from 'vitest'
import { bare, canAnswer, choicesOf, keep, letGo, LONG, SHORT, start, swap, wordsOf, type State, type Story } from './note'

const play = (s: Story, wanted: (word: string) => boolean) => {
  let st: State = start
  for (const p of choicesOf(s)) st = wanted(bare(wordsOf(s)[p])) ? keep(s, st) : letGo(s, st)
  return st
}

describe('the stories', () => {
  for (const s of [SHORT, LONG]) {
    it(`${s.id}: each question has its answer in exactly one word the reader decides about`, () => {
      for (const q of s.questions) expect(choicesOf(s).filter((p) => bare(wordsOf(s)[p]) === q.key), q.key).toHaveLength(1)
    })
    it(`${s.id}: has over twice as many words worth keeping as places, so the note must fill up`, () => {
      expect(choicesOf(s).length).toBeGreaterThan(s.size * 2)
    })
    it(`${s.id}: someone who knows the questions can answer them all, so the squeeze comes from not knowing`, () => {
      const keys = s.questions.map((q) => q.key)
      expect(s.questions.length).toBeLessThanOrEqual(s.size)
      const st = play(s, (w) => keys.includes(w))
      for (const q of s.questions) expect(canAnswer(s, st.note, q), q.key).toBe(true)
    })
  }
  it('take about 35 taps or fewer between them', () => {
    expect(choicesOf(SHORT).length + choicesOf(LONG).length).toBeLessThanOrEqual(35)
  })
  it('the longer story has a bigger note and more words', () => {
    expect(LONG.size).toBeGreaterThan(SHORT.size)
    expect(wordsOf(LONG).length).toBeGreaterThan(wordsOf(SHORT).length)
    expect(choicesOf(LONG).length).toBeGreaterThan(choicesOf(SHORT).length)
  })
})

describe('the note', () => {
  const filled = () => {
    let st = start
    for (let i = 0; i < SHORT.size; i++) st = keep(SHORT, st)
    return st
  }
  it('never holds more than its size', () => {
    const st = filled()
    expect(st.note).toHaveLength(SHORT.size)
    expect(keep(SHORT, st)).toBe(st)
  })
  it('swaps the word on show in with one tap', () => {
    const st = filled()
    const next = swap(SHORT, st, st.note[0])
    expect(next.note).toEqual([choicesOf(SHORT)[SHORT.size], ...st.note.slice(1)])
    expect(next.at).toBe(st.at + 1)
  })
  it('keeping only the newest words loses the start of the story', () => {
    let st = start
    let oldest = 0
    for (let i = 0; i < choicesOf(SHORT).length; i++) st = st.note.length < SHORT.size ? keep(SHORT, st) : swap(SHORT, st, st.note[oldest++ % SHORT.size])
    expect(canAnswer(SHORT, st.note, SHORT.questions[0])).toBe(false)
  })
})
