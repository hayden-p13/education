// The second play of lesson 2: byte-pair encoding's gluing steps, run on a word list small enough to watch.
import { glue, topPair, type Row } from './piecesBpe'

/** The toy's whole reading material: [word, how many times it occurs]. Hand-made. */
export const TOY_WORDS: [string, number][] = [
  ['walk', 5],
  ['walks', 3],
  ['walked', 3],
  ['walking', 4],
  ['talk', 4],
  ['talked', 3],
  ['talking', 5],
  ['jump', 3],
  ['jumped', 2],
  ['jumping', 3],
]

/** Words that are not in the list, built only from letters that are. */
export const UNSEEN = ['talks', 'stalking', 'stumped', 'wilting']

export const LETTERS = [...new Set(TOY_WORDS.flatMap(([w]) => [...w]))].sort()

export type Step = { a: string; b: string; count: number }

/** Every gluing step, in order, until no neighboring pair occurs twice. */
export const STEPS: Step[] = (() => {
  let rows: Row<string>[] = TOY_WORDS.map(([w, n]) => ({ syms: [...w], n }))
  const out: Step[] = []
  for (let best = topPair(rows); best && best.count > 1; best = topPair(rows)) {
    const { a, b, count } = best
    out.push({ a, b, count })
    rows = rows.map((r) => ({ syms: glue(r.syms, a, b, a + b), n: r.n }))
  }
  return out
})()

/** A word cut with the first `k` gluing steps, applied in the order they were made. */
export const cut = (word: string, k: number): string[] =>
  STEPS.slice(0, k).reduce((syms, { a, b }) => glue(syms, a, b, a + b), [...word])

/** Shapes in the box after `k` steps: the single letters plus one per step. */
export const boxSize = (k: number) => LETTERS.length + k

/** Pieces needed to write out the whole list, repeats included. */
export const listLength = (k: number) => TOY_WORDS.reduce((sum, [w, n]) => sum + n * cut(w, k).length, 0)
