// Trains the small merge table of Ms. Snowman lesson 2 and writes src/content/snowman/logic/piecesTable.ts.
//
// Training text: six novels from Project Gutenberg, all first published before 1929 and in the public domain
// in the United States. The text is not committed. Ebook numbers (https://www.gutenberg.org/ebooks/<number>):
//   11    Lewis Carroll, Alice's Adventures in Wonderland
//   12    Lewis Carroll, Through the Looking-Glass
//   55    L. Frank Baum, The Wonderful Wizard of Oz
//   271   Anna Sewell, Black Beauty
//   1342  Jane Austen, Pride and Prejudice
//   1661  Arthur Conan Doyle, The Adventures of Sherlock Holmes
// Only the text between the "*** START" and "*** END" lines is used.
//
// The everyday sentences we wrote for lesson 1 (logic/corpus.ts) are added several times over, so that
// ordinary words of today are not rare just because old novels seldom use them.
//
// Run: download https://www.gutenberg.org/cache/epub/<number>/pg<number>.txt into an empty folder, then
//   node scripts/train-pieces.mjs <folder>/pg11.txt <folder>/pg12.txt ...   (in the order above)
import { readFileSync, writeFileSync } from 'node:fs'
import { BYTES, chunks, glue, topPair } from '../src/content/snowman/logic/piecesBpe.ts'
import { SENTENCES } from '../src/content/snowman/logic/corpus.ts'

const MERGES = 3000
const OWN_TEXT_TIMES = 10

const files = process.argv.slice(2)
if (!files.length) throw new Error('give the text files as arguments')

const counts = new Map()
for (const file of files) {
  const raw = readFileSync(file, 'utf8')
  const start = raw.indexOf('\n', raw.indexOf('*** START'))
  const end = raw.indexOf('*** END')
  if (start < 0 || end < 0) throw new Error(`${file}: no start and end lines`)
  const text = raw
    .slice(start, end)
    .replace(/\[Illustration[^\]]*\]?\]?/g, ' ')
    .replace(/_/g, '')
    .replace(/\s+/g, ' ')
  for (const c of chunks(text)) counts.set(c, (counts.get(c) ?? 0) + 1)
}

for (const c of chunks(SENTENCES.join(' '))) counts.set(c, (counts.get(c) ?? 0) + OWN_TEXT_TIMES)

const encoder = new TextEncoder()
const rows = [...counts].map(([c, n]) => ({ syms: [...encoder.encode(c)], n }))
const merges = []
while (merges.length < MERGES) {
  const best = topPair(rows)
  if (!best || best.count < 2) break
  const id = BYTES + merges.length
  merges.push([best.a, best.b])
  for (const row of rows) row.syms = glue(row.syms, best.a, best.b, id)
  if (merges.length % 500 === 0) console.log(merges.length, 'glue steps')
}

writeFileSync(
  new URL('../src/content/snowman/logic/piecesTable.ts', import.meta.url),
  `// Written by scripts/train-pieces.mjs. Do not edit: the source of the training text is recorded there.
// Each entry "a b" is one glue step: pieces a and b become piece 256 + its position.
import type { Merge } from './piecesBpe'

export const MERGES: readonly Merge[] = '${merges.map(([a, b]) => `${a} ${b}`).join(',')}'
  .split(',')
  .map((p) => p.split(' ').map(Number) as [number, number])
`,
)
console.log(`${merges.length} glue steps from ${counts.size} distinct words`)
