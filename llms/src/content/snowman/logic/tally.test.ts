import { describe, expect, it } from 'vitest'
import { NEW_SENTENCES, SENTENCES } from './corpus'
import { RUNS_OUT } from './demo'
import { ROUNDS, tallyGuess } from './quiz'
import { choices, coverage, END, finish, isCopy, model, percent, show, table, tokenize, total, type Back } from './tally'

const BACKS: Back[] = [1, 2, 3]
const words = SENTENCES.flatMap((s) => tokenize(s).slice(0, -1))

/** A small seeded generator, so the random walks are the same every run. */
const seeded = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

describe('the text', () => {
  it('is a few thousand words of plain sentences, none repeated', () => {
    expect(words.length).toBeGreaterThan(2500)
    expect(words.length).toBeLessThan(5000)
    for (const s of [...SENTENCES, ...NEW_SENTENCES]) expect(s, s).toMatch(/^[A-Z][A-Za-z ]*\.$/)
    expect(new Set(SENTENCES).size).toBe(SENTENCES.length)
    for (const s of NEW_SENTENCES) expect(SENTENCES).not.toContain(s)
  })

  it('has no words that could be put together into something unkind or frightening', () => {
    const banned =
      /^(kill|die|dead|death|hurt|hit|blood|knife|gun|fire|fight|hate|stupid|ugly|fat|thin|sick|drunk|naked|body|baby|child|children|kid|kids|girl|boy|man|woman|he|she|him|her|his|bomb|shot|shoot|steal|sex|god|police|doctor|drug|wine|beer|poison|drown|burn|punch|kick|bite|bad|angry|cry|alone|afraid)$/i
    expect([...words, ...NEW_SENTENCES.flatMap((s) => tokenize(s))].filter((w) => banned.test(w))).toEqual([])
  })
})

describe('counting', () => {
  it('counts what came next', () => {
    const seen = SENTENCES.filter((s) => s.startsWith('See you ')).length
    const after = choices(model, ['see', 'you'], 2)
    expect(seen).toBeGreaterThan(3)
    expect(total(after)).toBeGreaterThanOrEqual(seen)
    expect(after[0].count).toBeGreaterThanOrEqual(after.at(-1)!.count)
  })

  it('gives equal counts the same percentage, and loses no counts in the short table', () => {
    expect([percent(1, 11), percent(1, 3), percent(2, 3), percent(1, 500)]).toEqual(['9%', '33%', '67%', 'under 1%'])
    for (const back of BACKS)
      for (const s of NEW_SENTENCES) {
        const list = choices(model, tokenize(s).slice(0, 3), back)
        expect(total(table(list).map((r) => ({ word: r.word ?? '', count: r.count })))).toBe(total(list))
      }
  })

  it('writes words the way a person would', () => {
    expect(show(['we', 'went', 'home', END, 'I', 'am'])).toBe('We went home. I am')
  })
})

describe('what the lesson says about looking further back', () => {
  const at = BACKS.map((b) => coverage(model, NEW_SENTENCES, b))

  it('guesses better when it has seen the words', () => {
    const rate = at.map((c) => c.right / c.seen)
    expect(rate[1]).toBeGreaterThan(rate[0])
    expect(rate[2]).toBeGreaterThan(rate[1])
  })

  it('has seen the words less and less often in new writing', () => {
    expect(at[0].seen / at[0].places).toBeGreaterThan(0.95)
    expect(at[1].seen).toBeLessThan(at[0].seen)
    expect(at[2].seen).toBeLessThan(at[1].seen)
    expect(at[2].seen / at[2].places).toBeLessThan(0.75)
  })

  it('tests on new sentences made only of words it has read', () => {
    const known = new Set(words)
    expect(NEW_SENTENCES.flatMap((s) => tokenize(s).slice(0, -1)).filter((w) => !known.has(w))).toEqual([])
  })

  it('often has only one thing to say in the middle of a sentence, three words back', () => {
    const lists = SENTENCES.flatMap((s) => tokenize(s).slice(2, -1).map((_, i) => choices(model, tokenize(s).slice(0, i + 3), 3)))
    expect(lists.filter((l) => l.length === 1).length / lists.length).toBeGreaterThan(0.5)
  })

  it('gets fewer right over all places at three words than at two, as the text says', () => {
    expect(at[2].right).toBeLessThan(at[1].right)
  })

  it('rambles at one word back and mostly copies its text at three', () => {
    const copies = BACKS.map((back) => {
      const random = seeded(7)
      let n = 0
      for (let i = 0; i < 500; i++) if (isCopy(model, finish(model, [], back, random))) n++
      return n / 500
    })
    expect(copies[0]).toBeLessThan(0.1)
    expect(copies[1]).toBeGreaterThan(copies[0])
    expect(copies[2]).toBeGreaterThan(0.65)
  })

  it('runs out on an ordinary message that one and two words back can still continue', () => {
    expect(choices(model, RUNS_OUT, 1).length).toBeGreaterThan(0)
    expect(choices(model, RUNS_OUT, 2).length).toBeGreaterThan(0)
    expect(choices(model, RUNS_OUT, 3)).toEqual([])
    // and a reader could have tapped their way there word by word
    for (let i = 0; i < RUNS_OUT.length; i++) expect(choices(model, RUNS_OUT.slice(0, i), 1).map((c) => c.word)).toContain(RUNS_OUT[i])
  })

  it('never reaches a dead end at one word back', () => {
    for (const w of new Set(words)) expect(choices(model, [w], 1).length, w).toBeGreaterThan(0)
  })
})

describe('the guessing game', () => {
  it('uses new sentences, four different options and a clue from the sentence', () => {
    for (const r of ROUNDS) {
      expect(SENTENCES.join(' ')).not.toContain(`${r.before} ${r.answer}`)
      expect(new Set(r.options).size).toBe(4)
      expect(r.options).toContain(r.answer)
      expect(r.before).toContain(r.clue)
    }
  })

  it('the tally always has a guess, it is one of the options, and a person can beat it', () => {
    for (const r of ROUNDS) expect(r.options, r.before).toContain(tallyGuess(r))
    const right = ROUNDS.filter((r) => tallyGuess(r) === r.answer).length
    expect(right).toBeGreaterThanOrEqual(2)
    expect(right).toBeLessThanOrEqual(4)
  })
})
