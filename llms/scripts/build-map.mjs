// Builds src/content/snowman/logic/mapData.ts from the GloVe word vectors.
//
//   node scripts/build-map.mjs <path to glove.6B.300d.txt>
//
// The file comes from glove.6B.zip (https://nlp.stanford.edu/data/glove.6B.zip, or
// https://huggingface.co/stanfordnlp/glove). Unpack it outside the repo. No dependencies.
// Neighbors are found by cosine similarity in all 300 dimensions, among the words listed below.
// The flat positions are a t-SNE squash of the same vectors, used only for display.
//
// Every word and every neighbor pair the app can show was read by a person or an assistant
// before shipping. After changing the list, read the printed pairs again.
import { createReadStream, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

const CHECKED = '2026-12-22'
const K = 6

const WORDS = {
  animals: 'dog cat horse cow pig sheep goat rabbit mouse hamster duck chicken goose frog turtle snake fish shark whale dolphin lion tiger bear wolf fox deer elephant giraffe zebra bee butterfly spider owl eagle parrot penguin kitten',
  food: 'bread cheese butter milk egg rice pasta soup salad sandwich pizza cake cookie pie chocolate sugar salt pepper honey jam apple banana orange lemon grape strawberry peach pear potato tomato onion carrot garlic lettuce mushroom meat beef coffee tea juice water',
  weather: 'rain snow wind storm cloud sun fog ice frost thunder lightning flood drought hot warm cool dry wet sunny rainy cloudy windy summer winter spring autumn',
  town: 'school library museum park bank shop store market restaurant cafe bakery pharmacy hospital hotel cinema theater station airport bridge street road square garden playground stadium pool office factory farm',
  home: 'house kitchen bedroom bathroom door window wall floor roof stairs table chair sofa bed desk shelf lamp mirror clock carpet curtain pillow blanket towel cup mug plate bowl fork spoon knife pot pan bottle oven fridge key umbrella bag box book pencil pen paper scissors phone computer camera radio',
  travel: 'car bus train tram bicycle motorcycle truck taxi boat ship plane helicopter ticket map suitcase',
  nature: 'river lake sea ocean beach island mountain hill valley forest desert field tree flower grass leaf rock sand',
  clothes: 'shirt coat jacket sweater hat scarf glove shoe boot sock',
  doing: 'eat drink cook bake boil fry wash clean sweep read write draw paint sing dance walk run jump swim climb drive ride fly sleep wake sit stand open close buy sell pay give take push pull lift carry build fix break',
  describing: 'big small fast slow new old full empty heavy light loud quiet soft hard sweet sour',
}
/** Words left off the map until the reader has placed them. Neighbors never include them. */
const NEW_WORDS = ['puppy', 'cold', 'sell']

const map = Object.entries(WORDS).flatMap(([group, s]) => s.split(' ').map((w) => ({ w, group }))).filter((x) => !NEW_WORDS.includes(x.w))
const newWords = NEW_WORDS.map((w) => ({ w, group: Object.keys(WORDS).find((g) => WORDS[g].split(' ').includes(w)) ?? 'animals' }))
const all = [...map, ...newWords]
const dup = all.map((x) => x.w).filter((w, i, a) => a.indexOf(w) !== i)
if (dup.length) throw new Error('listed twice: ' + dup)

const file = process.argv[2]
if (!file) throw new Error('usage: node scripts/build-map.mjs <glove.6B.300d.txt>')
const wanted = new Set(all.map((x) => x.w))
const vectors = new Map()
for await (const line of createInterface({ input: createReadStream(file), crlfDelay: Infinity })) {
  const cut = line.indexOf(' ')
  const w = line.slice(0, cut)
  if (!wanted.has(w)) continue
  const v = line.slice(cut + 1).split(' ').map(Number)
  if (v.length !== 300 || v.some((x) => !Number.isFinite(x))) throw new Error('bad vector for ' + w)
  const len = Math.hypot(...v)
  vectors.set(w, v.map((x) => x / len))
}
for (const w of wanted) if (!vectors.has(w)) throw new Error('not in the file: ' + w)

const V = all.map((x) => vectors.get(x.w))
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)
const sim = V.map((a) => V.map((b) => dot(a, b)))
const neighbors = all.map((_, i) => map.map((_, j) => j).filter((j) => j !== i).sort((a, b) => sim[i][b] - sim[i][a]).slice(0, K))

// t-SNE on cosine distance, with a fixed seed so the picture is the same every run.
function tsne(sim, perplexity, steps) {
  const n = sim.length
  let seed = 7
  const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647)
  const D = sim.map((r) => r.map((s) => 2 - 2 * s))
  const P = Array.from({ length: n }, () => new Array(n).fill(0))
  for (let i = 0; i < n; i++) {
    let lo = 0, hi = Infinity, beta = 1
    for (let t = 0; t < 60; t++) {
      let sum = 0, H = 0
      for (let j = 0; j < n; j++) if (j !== i) sum += P[i][j] = Math.exp(-D[i][j] * beta)
      for (let j = 0; j < n; j++) if (j !== i) { P[i][j] /= sum; if (P[i][j] > 1e-12) H -= P[i][j] * Math.log(P[i][j]) }
      if (H > Math.log(perplexity)) { lo = beta; beta = hi === Infinity ? beta * 2 : (beta + hi) / 2 } else { hi = beta; beta = (beta + lo) / 2 }
    }
  }
  const S = P.map((r, i) => r.map((p, j) => Math.max((p + P[j][i]) / (2 * n), 1e-12)))
  const Y = Array.from({ length: n }, () => [(rand() - 0.5) * 1e-3, (rand() - 0.5) * 1e-3])
  const U = Y.map(() => [0, 0])
  for (let it = 0; it < steps; it++) {
    const num = Y.map((a) => Y.map((b) => 1 / (1 + (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)))
    let Z = 0
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) Z += num[i][j]
    const ex = it < 250 ? 8 : 1
    for (let i = 0; i < n; i++) {
      const g = [0, 0]
      for (let j = 0; j < n; j++) {
        if (i === j) continue
        const m = 4 * (ex * S[i][j] - num[i][j] / Z) * num[i][j]
        g[0] += m * (Y[i][0] - Y[j][0])
        g[1] += m * (Y[i][1] - Y[j][1])
      }
      for (const d of [0, 1]) U[i][d] = (it < 250 ? 0.5 : 0.8) * U[i][d] - 150 * g[d]
    }
    for (let i = 0; i < n; i++) for (const d of [0, 1]) Y[i][d] += Math.max(-5, Math.min(5, U[i][d]))
  }
  return Y
}

const Y = tsne(sim, 12, 1500)
// Turn the picture so its longest direction runs top to bottom (phones are tall; wide screens swap the axes).
const mean = [0, 1].map((d) => Y.reduce((s, p) => s + p[d], 0) / Y.length)
const C = Y.map((p) => [p[0] - mean[0], p[1] - mean[1]])
const sxx = C.reduce((s, p) => s + p[0] ** 2, 0), syy = C.reduce((s, p) => s + p[1] ** 2, 0), sxy = C.reduce((s, p) => s + p[0] * p[1], 0)
const a = 0.5 * Math.atan2(2 * sxy, sxx - syy)
const R = C.map(([x, y]) => [-x * Math.sin(a) + y * Math.cos(a), x * Math.cos(a) + y * Math.sin(a)])
const unit = [0, 1].map((d) => {
  const lo = Math.min(...R.map((p) => p[d])), hi = Math.max(...R.map((p) => p[d]))
  return (v) => Math.round((1000 * (v - lo)) / (hi - lo))
})
const xy = R.map((p) => [unit[0](p[0]), unit[1](p[1])])

const row = (x, i) => `  { w: '${x.w}', g: '${x.group}', x: ${xy[i][0]}, y: ${xy[i][1]}, n: [${neighbors[i].join(', ')}] },`
writeFileSync(new URL('../src/content/snowman/logic/mapData.ts', import.meta.url), `// GENERATED by scripts/build-map.mjs. Do not edit by hand.
// Source: GloVe pretrained word vectors, glove.6B (Wikipedia 2014 + Gigaword 5), 300 dimensions.
//   J. Pennington, R. Socher, C. Manning, "GloVe: Global Vectors for Word Representation", 2014.
//   https://nlp.stanford.edu/projects/glove/
// License of the vectors: Public Domain Dedication and License v1.0
//   (https://opendatacommons.org/licenses/pddl/1-0/), as stated on the page above.
// Checked ${CHECKED}: the live page timed out; read on the Internet Archive snapshot
//   https://web.archive.org/web/20251231234834/https://nlp.stanford.edu/projects/glove/
//
// g: our own grouping, for the word picker only. x, y: flat picture, 0 to 1000, display only.
// n: the ${K} nearest words in MAP_WORDS, closest first, by cosine similarity in all 300 dimensions.
export type MapWord = { w: string; g: string; x: number; y: number; n: number[] }

export const MAP_WORDS: MapWord[] = [
${map.map(row).join('\n')}
]

export const NEW_WORDS: MapWord[] = [
${newWords.map((x, i) => row(x, map.length + i)).join('\n')}
]
`)

for (const [i, x] of all.entries()) console.log(`${x.w}: ${neighbors[i].map((j) => map[j].w).join(' ')}`)
console.error(`${map.length} map words, ${newWords.length} new words`)
