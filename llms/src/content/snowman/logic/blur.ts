// Lesson 4: a note that blurs. A simplified illustration, but really computed: every new word takes a
// share of the note, and everything already there shrinks to make room.

export const BLUR_WORDS = 'Sam has left the spare key under the yellow pot by the old back door'.split(' ')

/** How the note is split after `count` words: one fraction per word, then what is still blank. They add to 1.
 *  The note starts blank, so every word is treated alike and an older one always holds less. */
export function shares(count: number, take: number): { words: number[]; blank: number } {
  let words: number[] = []
  let blank = 1
  for (let i = 0; i < count; i++) {
    words = [...words.map((s) => s * (1 - take)), take]
    blank *= 1 - take
  }
  return { words, blank }
}

export const TAKES = [
  { name: 'A little', take: 0.1 },
  { name: 'A quarter', take: 0.25 },
  { name: 'Half', take: 0.5 },
]
