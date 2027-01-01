// Lesson 05's toy. No model runs: every mask below is a guess written by hand, mistakes included.
import { AT, BOWL, COFFEE, emptyTable, GLASS_STEM, HANDLE, HANDLE_HOLE, id, MH, MUG, MW, paintApple, pixels, tablePicture, type Run } from './masksPicture'
import type { Rgb } from './scene'

export type PartId = 'apple' | 'leaf' | 'mug' | 'coffee' | 'handle' | 'bowl' | 'stem'
export type Thing = 'apple' | 'mug' | 'glass'

export const TABLE_PICTURE = tablePicture()

const applePixels = paintApple(emptyTable(), AT.apple.x, AT.apple.y)

/** A guess: the right pixels, plus some it wrongly takes, minus some it wrongly leaves. */
const guess = (truth: number[], add: Run[], drop: Run[]): number[] => {
  const out = new Set([...truth, ...pixels(add)])
  for (const i of pixels(drop)) out.delete(i)
  return [...out]
}
const without = (a: number[], b: number[]) => a.filter((i) => !new Set(b).has(i))

type Part = {
  thing: Thing
  /** Where this part really is: a tap here means this part. */
  truth: number[]
  /** What the toy lifts for that tap. */
  mask: number[]
  /** The button that taps this part, and the spot it taps. */
  tap: string
  spot: [number, number]
}

const apple = without([...applePixels.skin, ...applePixels.stem], applePixels.leaf)

export const PARTS: Record<PartId, Part> = {
  apple: {
    thing: 'apple', tap: 'The apple', spot: [11, 29], truth: apple,
    // dimple filled in, the top of the stem lost, a ragged side, a bite of shadow, a hole at the shine
    mask: guess(apple, [[21, 11, 11], [22, 12, 13], [28, 22, 22], [29, 22, 22], [37, 10, 16]], [[17, 3, 24], [18, 3, 24], [19, 3, 24], [24, 6, 8], [25, 6, 7], [31, 3, 3], [33, 4, 4]]),
  },
  leaf: {
    thing: 'apple', tap: 'The apple’s leaf', spot: [18, 18], truth: applePixels.leaf,
    mask: guess(applePixels.leaf, [[20, 14, 15]], [[16, 17, 19], [17, 20, 21], [18, 21, 21]]),
  },
  mug: {
    thing: 'mug', tap: 'The mug', spot: [33, 27], truth: without(pixels(MUG), pixels(COFFEE)),
    // the handle left out, round corners, a ragged left side, some shadow taken
    mask: guess(pixels(MUG), [[24, 26, 26], [25, 26, 26], [36, 35, 40]], [[18, 27, 28], [18, 39, 40], [19, 27, 27], [34, 27, 27], [34, 40, 40], [35, 28, 29], [35, 38, 39], [30, 27, 27]]),
  },
  coffee: {
    thing: 'mug', tap: 'The coffee in the mug', spot: [33, 19], truth: pixels(COFFEE),
    mask: guess(pixels(COFFEE), [[21, 33, 35]], [[19, 28, 28]]),
  },
  handle: {
    thing: 'mug', tap: 'The mug’s handle', spot: [45, 25], truth: pixels(HANDLE),
    // the gap you see through the handle gets filled in
    mask: guess([...pixels(HANDLE), ...pixels(HANDLE_HOLE)], [], [[30, 43, 44]]),
  },
  bowl: {
    thing: 'glass', tap: 'The wine glass', spot: [56, 15], truth: pixels(BOWL),
    // see-through: gaps in the middle and along one side, a stray speck of wall
    mask: guess(pixels(BOWL), [[9, 63, 63], [10, 63, 63]], [[11, 51, 54], [13, 55, 59], [14, 55, 60], [15, 57, 60], [16, 58, 59], [12, 61, 62], [13, 62, 62], [17, 50, 52], [18, 51, 53]]),
  },
  stem: {
    thing: 'glass', tap: 'The glass’s stem', spot: [56, 28], truth: pixels(GLASS_STEM),
    // a thin line breaks up
    mask: guess(pixels(GLASS_STEM), [[32, 57, 57]], [[24, 56, 56], [25, 56, 56], [28, 56, 56], [29, 56, 56], [30, 56, 56], [34, 51, 53], [34, 59, 61]]),
  },
}
export const PART_IDS = Object.keys(PARTS) as PartId[]

/** The part under a tap, allowing a near miss of one pixel so thin things can be hit with a finger. */
export function partAt(x: number, y: number): PartId | null {
  const near: [number, number][] = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
  for (const [dx, dy] of near) {
    const p = PART_IDS.find((k) => x + dx >= 0 && x + dx < MW && PARTS[k].truth.includes(id(x + dx, y + dy)))
    if (p) return p
  }
  return null
}

/** What has been lifted: parts tapped in, and parts tapped back out, all of one thing. */
export type Lift = { thing: Thing | null; added: PartId[]; removed: PartId[] }
export const NOTHING: Lift = { thing: null, added: [], removed: [] }

export function liftedMask({ added, removed }: Lift): Set<number> {
  const out = new Set(added.flatMap((p) => PARTS[p].mask))
  for (const p of removed) for (const i of PARTS[p].mask) out.delete(i)
  return out
}

/** Is most of this part already lifted? */
export const isIn = (lift: Lift, part: PartId): boolean => {
  const have = liftedMask(lift)
  const { truth } = PARTS[part]
  return truth.filter((i) => have.has(i)).length > truth.length / 2
}

/** One tap: a new thing starts afresh, a missing part is added, a lifted part is taken out. */
export function tap(lift: Lift, part: PartId): Lift {
  const { thing } = PARTS[part]
  if (lift.thing !== thing) return { thing, added: [part], removed: [] }
  const added = lift.added.filter((p) => p !== part)
  const removed = lift.removed.filter((p) => p !== part)
  const next = isIn(lift, part)
    ? { thing, added, removed: lift.added.includes(part) ? removed : [...removed, part] }
    : { thing, added: [...added, part], removed }
  return liftedMask(next).size ? next : NOTHING
}

/** How many pixels the tightest box around the mask holds, and where it sits. */
export function boxOf(mask: Iterable<number>) {
  const xs: number[] = []
  const ys: number[] = []
  for (const i of mask) {
    xs.push(i % MW)
    ys.push(Math.floor(i / MW))
  }
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  const w = Math.max(...xs) - x + 1
  const h = Math.max(...ys) - y + 1
  return { x, y, w, h, size: w * h }
}

/** Two apples side by side. `gap` is the number of empty columns between their widest rows; below zero they overlap. */
export const GAPS = { min: -5, max: 4, start: -1 }
export type Pair = { picture: Rgb[]; first: number[]; second: number[] }

export function applePair(gap: number): Pair {
  const picture = emptyTable()
  const left = 13 - Math.floor(gap / 2)
  const right = left + 19 + gap
  const back = paintApple(picture, right, 19)
  const front = paintApple(picture, left, 21)
  const all = (a: typeof front) => [...a.skin, ...a.stem, ...a.leaf]
  const first = all(front)
  const second = without(all(back), first)
  // Where they meet the guess is unsure, and a few pixels go to the wrong apple.
  if (gap <= 0) {
    const edge = second.filter((i) => first.includes(i - 1))
    const wrong = edge.filter((_, k) => k % 3 === 1)
    return { picture, first: [...first, ...wrong], second: without(second, wrong) }
  }
  return { picture, first, second }
}

/** How many separate patches the pixels fall into, counting pixels that share a side as one patch. */
export function patches(mask: number[]): number {
  const left = new Set(mask)
  let n = 0
  for (const start of mask) {
    if (!left.delete(start)) continue
    n++
    const stack = [start]
    while (stack.length) {
      const i = stack.pop()!
      const x = i % MW
      for (const j of [x > 0 ? i - 1 : -1, x < MW - 1 ? i + 1 : -1, i - MW, i + MW]) if (j >= 0 && j < MW * MH && left.delete(j)) stack.push(j)
    }
  }
  return n
}
