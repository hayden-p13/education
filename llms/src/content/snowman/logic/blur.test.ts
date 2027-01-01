import { describe, expect, it } from 'vitest'
import { BLUR_WORDS, shares, TAKES } from './blur'
import { LENGTHS, looks } from './pairs'

const n = BLUR_WORDS.length
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)

describe('the blurring note', () => {
  it('is always exactly full, counting what is still blank', () => {
    for (const { take } of TAKES)
      for (let c = 1; c <= n; c++) {
        const note = shares(c, take)
        expect(sum(note.words) + note.blank).toBeCloseTo(1)
      }
  })
  it('always holds less of an older word than of the one after it', () => {
    for (const { take } of TAKES) {
      const { words } = shares(n, take)
      for (let i = 1; i < n; i++) expect(words[i - 1]).toBeLessThan(words[i])
    }
  })
  it('nearly loses the first word by the end at the middle setting, though no word was thrown out', () => {
    const first = shares(n, 0.25).words[0]
    expect(first).toBeGreaterThan(0)
    expect(first).toBeLessThan(0.01)
  })
  it('trades old against new: taking little keeps more of the first word and less of the last', () => {
    const gentle = shares(n, 0.1).words
    const rough = shares(n, 0.5).words
    expect(gentle[0]).toBeGreaterThan(shares(n, 0.25).words[0])
    expect(gentle[n - 1]).toBeLessThan(rough[n - 1])
  })
})

describe('the amount of looking', () => {
  it('counts one look for each word and each word before it', () => {
    for (const w of LENGTHS) expect(looks(w)).toBe(sum(Array.from({ length: w }, (_, i) => i + 1)))
  })
  it('grows about four times when the text doubles', () => {
    for (const w of [10, 20]) {
      expect(looks(2 * w) / looks(w)).toBeGreaterThan(3.7)
      expect(looks(2 * w) / looks(w)).toBeLessThan(4)
    }
  })
})
