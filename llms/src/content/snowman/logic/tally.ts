// A counting model: for the last 1, 2 or 3 words, tally which word came next.
import { SENTENCES } from './corpus'

export const START = '<s>'
export const END = '.'
export const MAX_BACK = 3
export type Back = 1 | 2 | 3

export type Choice = { word: string; count: number }
export type Model = { followers: Map<string, Map<string, number>>; written: Set<string> }

/** "I am on the bus." -> ["I", "am", "on", "the", "bus", "."] with ordinary words in lower case. */
export function tokenize(sentence: string): string[] {
  const words = sentence.replace(/\.\s*$/, '').split(/\s+/).filter(Boolean)
  return [...words.map((w) => (w === 'I' ? w : w.toLowerCase())), END]
}

const key = (context: string[]) => context.join(' ')

export function train(sentences: string[]): Model {
  const followers = new Map<string, Map<string, number>>()
  const written = new Set<string>()
  for (const s of sentences) {
    const tokens = [START, ...tokenize(s)]
    written.add(key(tokens.slice(1)))
    for (let i = 1; i < tokens.length; i++) {
      for (let back = 1; back <= MAX_BACK && back <= i; back++) {
        const k = key(tokens.slice(i - back, i))
        const next = followers.get(k) ?? new Map<string, number>()
        next.set(tokens[i], (next.get(tokens[i]) ?? 0) + 1)
        followers.set(k, next)
      }
    }
  }
  return { followers, written }
}

export const model = train(SENTENCES)

/** The words the model looks at: the last `back` words of the sentence being written. */
export function contextOf(words: string[], back: Back): string[] {
  const last = words.lastIndexOf(END)
  return [START, ...words.slice(last + 1)].slice(-back)
}

/** Every word seen after this context, most frequent first (ties in alphabetical order). */
export function choices(m: Model, words: string[], back: Back): Choice[] {
  const next = m.followers.get(key(contextOf(words, back)))
  if (!next) return []
  return [...next]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
}

export const total = (list: Choice[]) => list.reduce((n, c) => n + c.count, 0)

/** A share as a whole percentage. Equal counts always show the same number. */
export function percent(count: number, sum: number): string {
  const p = Math.round((100 * count) / sum)
  return p === 0 ? 'under 1%' : `${p}%`
}

export type Row = { word: string | null; count: number }

/** The top `n` choices plus one row (word: null) for everything else. */
export function table(list: Choice[], n = 5): Row[] {
  if (list.length <= n + 1) return list
  const shown = list.slice(0, n)
  return [...shown, { word: null, count: total(list) - total(shown) }]
}

/** Pick a word with a chance in proportion to its count. `random` is in [0, 1). */
export function pick(list: Choice[], random: number): string | undefined {
  let at = random * total(list)
  for (const c of list) if ((at -= c.count) < 0) return c.word
  return list.at(-1)?.word
}

/** Keep adding words by chance until the sentence ends, the model runs out, or `limit` words. */
export function finish(m: Model, words: string[], back: Back, random: () => number, limit = 18): string[] {
  const out = [...words]
  if (out.at(-1) === END) return out
  for (let i = 0; i < limit; i++) {
    const word = pick(choices(m, out, back), random())
    if (word === undefined) break
    out.push(word)
    if (word === END) break
  }
  return out
}

/** Is the finished sentence, word for word, one the model learned from? */
export function isCopy(m: Model, words: string[]): boolean {
  if (words.at(-1) !== END) return false
  const before = words.slice(0, -1).lastIndexOf(END)
  return m.written.has(key(words.slice(before + 1)))
}

/** Words as a person would write them: capital at the start of a sentence, no space before ".". */
export function show(words: string[]): string {
  let text = ''
  let start = true
  for (const w of words) {
    if (w === END) {
      text += '.'
      start = true
      continue
    }
    text += (text ? ' ' : '') + (start ? w[0].toUpperCase() + w.slice(1) : w)
    start = false
  }
  return text
}

/** How often, at the places in new writing, the model has seen the last `back` words before. */
export function coverage(m: Model, sentences: string[], back: Back) {
  let places = 0
  let seen = 0
  let right = 0
  let options = 0
  for (const s of sentences) {
    const tokens = tokenize(s)
    for (let i = 0; i < tokens.length; i++) {
      places++
      const list = choices(m, tokens.slice(0, i), back)
      if (!list.length) continue
      seen++
      options += list.length
      if (list[0].word === tokens[i]) right++
    }
  }
  return { places, seen, right, meanOptions: options / seen }
}
