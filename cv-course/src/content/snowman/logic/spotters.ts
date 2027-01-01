// Lesson 03: a toy "chain of spotters", built by hand. It is not a trained model.
// Layer 1: small stencils slid over every square. Layer 2: parts made from their responses. Last: one score per name.

/** The drawing is SIZE by SIZE squares; 1 is ink, 0 is paper. */
export const SIZE = 24
export type Grid = number[]

export const emptyGrid = (): Grid => Array.from({ length: SIZE * SIZE }, () => 0)
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < SIZE && y < SIZE
export const ink = (g: Grid, x: number, y: number): number => (inside(x, y) ? g[y * SIZE + x] : 0)

/** Set every square on the straight stroke from one square to another. */
export function stroke(g: Grid, x0: number, y0: number, x1: number, y1: number, value = 1): Grid {
  const out = [...g]
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (n ? ((x1 - x0) * i) / n : 0))
    const y = Math.round(y0 + (n ? ((y1 - y0) * i) / n : 0))
    if (inside(x, y)) out[y * SIZE + x] = value
  }
  return out
}

export type StencilId = 'flat' | 'upright' | 'rising' | 'falling' | 'dot'

/** A response of this much or more counts as "found it here". */
export type Stencil = { id: StencilId; name: string; grid: number[][]; enough: number }

const line = (cells: (r: number, c: number) => boolean) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => (cells(r, c) ? 2 : -1)))

export const STENCILS: Stencil[] = [
  { id: 'flat', name: 'Level line', grid: line((r) => r === 1), enough: 5 },
  { id: 'upright', name: 'Upright line', grid: line((_, c) => c === 1), enough: 5 },
  { id: 'rising', name: 'Rising slant', grid: line((r, c) => r + c === 2), enough: 5 },
  { id: 'falling', name: 'Falling slant', grid: line((r, c) => r === c), enough: 5 },
  { id: 'dot', name: 'Blob', grid: [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => (r % 3 && c % 3 ? 2 : -1))), enough: 7 },
]

/** What the stencil gives at (x, y): ink under each square times that square's number, all added up. */
export function responseAt(g: Grid, s: Stencil, x: number, y: number): number {
  let sum = 0
  s.grid.forEach((row, r) => row.forEach((w, c) => (sum += w * ink(g, x + c - 1, y + r - 1))))
  return sum
}

export const responseMap = (g: Grid, s: Stencil): number[] => g.map((_, i) => responseAt(g, s, i % SIZE, Math.floor(i / SIZE)))

export type Maps = Record<StencilId, number[]>
export const allMaps = (g: Grid): Maps => Object.fromEntries(STENCILS.map((s) => [s.id, responseMap(g, s)])) as Maps

type Spot = { x: number; y: number }
/** A stretch of touching "found it" squares. */
type Run = { x0: number; x1: number; y0: number; y1: number }

const hit = (m: Maps, id: StencilId, x: number, y: number) => inside(x, y) && m[id][y * SIZE + x] >= STENCILS.find((s) => s.id === id)!.enough

function runs(m: Maps, id: StencilId): Run[] {
  const seen = new Set<number>()
  const out: Run[] = []
  for (let i = 0; i < SIZE * SIZE; i++) {
    if (seen.has(i) || !hit(m, id, i % SIZE, Math.floor(i / SIZE))) continue
    const run = { x0: SIZE, x1: 0, y0: SIZE, y1: 0 }
    const todo = [i]
    seen.add(i)
    while (todo.length) {
      const j = todo.pop()!
      const x = j % SIZE
      const y = Math.floor(j / SIZE)
      run.x0 = Math.min(run.x0, x)
      run.x1 = Math.max(run.x1, x)
      run.y0 = Math.min(run.y0, y)
      run.y1 = Math.max(run.y1, y)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const k = (y + dy) * SIZE + x + dx
          if (!seen.has(k) && hit(m, id, x + dx, y + dy)) {
            seen.add(k)
            todo.push(k)
          }
        }
    }
    out.push(run)
  }
  return out
}

/** Join flat stretches that are one line with a small gap, such as a whisker crossing the outline. */
const joined = (flats: Run[]): Run[] =>
  [...flats]
    .sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)
    .reduce<Run[]>((out, r) => {
      const last = out[out.length - 1]
      if (last && last.y0 === r.y0 && r.x0 - last.x1 <= 4) out[out.length - 1] = { ...last, x1: Math.max(last.x1, r.x1), y1: Math.max(last.y1, r.y1) }
      else out.push(r)
      return out
    }, [])

/** Keep one spot from each huddle of nearby ones. */
const apart = (spots: Spot[], gap = 3): Spot[] =>
  spots.reduce<Spot[]>((kept, s) => (kept.some((k) => Math.abs(k.x - s.x) <= gap && Math.abs(k.y - s.y) <= gap) ? kept : [...kept, s]), [])

/** How many squares in a row, walking away from (x, y), the slant stencil answers. */
function arm(m: Maps, id: StencilId, x: number, y: number, dx: number, dy: number): number {
  let n = 0
  while (hit(m, id, x + dx * (n + 1), y + dy * (n + 1))) n++
  return n
}

/** Where two slants meet in a point. `side` is up for a ^ shape, left for <, right for >. */
function points(m: Maps, side: 'up' | 'left' | 'right'): (Spot & { size: number })[] {
  const found: (Spot & { size: number })[] = []
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const [a, b] =
        side === 'up'
          ? // the two arms may meet in one square or in two side by side
            [arm(m, 'rising', x, y, -1, 1), Math.max(arm(m, 'falling', x, y, 1, 1), arm(m, 'falling', x + 1, y, 1, 1))]
          : side === 'left'
            ? [arm(m, 'rising', x, y, 1, -1), arm(m, 'falling', x, y, 1, 1)]
            : [arm(m, 'falling', x, y, -1, -1), arm(m, 'rising', x, y, -1, 1)]
      if (a && b) found.push({ x, y, size: Math.min(a, b) })
    }
  return found.sort((p, q) => q.size - p.size)
}

export type Parts = {
  /** Small ^ shapes. */
  tips: Spot[]
  /** A large ^ shape. */
  roof: Spot[]
  /** Two blobs level with each other. */
  eyePair: Spot[]
  /** Short flat lines lying one above another. */
  whiskers: Spot[]
  /** Tall upright lines. */
  walls: Spot[]
  /** Long flat lines. */
  floor: Spot[]
  /** < or > shapes. */
  ends: Spot[]
  /** A single blob. */
  oneEye: Spot[]
}

const ROOF = 5

const middle = (r: Run): Spot => ({ x: Math.round((r.x0 + r.x1) / 2), y: Math.round((r.y0 + r.y1) / 2) })

export function findParts(m: Maps): Parts {
  const up = points(m, 'up')
  const roof = apart(up.filter((p) => p.size >= ROOF), 4)
  const tips = apart(up.filter((p) => p.size < ROOF && !roof.some((r) => Math.abs(r.x - p.x) < 5 && Math.abs(r.y - p.y) < 5)))
  const blobs = apart(runs(m, 'dot').map(middle), 1)
  const pair = blobs.flatMap((a) => blobs.filter((b) => Math.abs(a.y - b.y) <= 1 && b.x - a.x >= 4 && b.x - a.x <= 12).map((b) => [a, b]))[0]
  const flats = joined(runs(m, 'flat'))
  const short = flats.filter((r) => r.x1 - r.x0 <= 7)
  const whiskers = short.filter((a) => short.some((b) => Math.abs(a.y0 - b.y0) >= 2 && Math.abs(a.y0 - b.y0) <= 3 && a.x0 <= b.x1 && b.x0 <= a.x1))
  return {
    tips,
    roof,
    eyePair: pair ?? [],
    whiskers: whiskers.map(middle),
    walls: runs(m, 'upright').filter((r) => r.y1 - r.y0 >= 6).map(middle),
    floor: flats.filter((r) => r.x1 - r.x0 >= 9).map(middle),
    ends: apart([...points(m, 'left'), ...points(m, 'right')].filter((p) => p.size >= 4), 4),
    oneEye: blobs.length === 1 ? blobs : [],
  }
}

export type PartId = keyof Parts

export const PART_NAMES: Record<PartId, string> = {
  tips: 'small points',
  roof: 'large point',
  eyePair: 'pair of blobs',
  whiskers: 'stacked short lines',
  walls: 'tall upright lines',
  floor: 'long flat line',
  ends: 'sideways points',
  oneEye: 'single blob',
}

export type Name = 'cat' | 'house' | 'fish'
export const NAMES: Name[] = ['cat', 'house', 'fish']

/** The last vote: how many points each part is worth to each name, and how many of the part earn them all. */
export const VOTES: Record<Name, { part: PartId; points: number; need: number }[]> = {
  cat: [
    { part: 'tips', points: 4, need: 2 },
    { part: 'eyePair', points: 3, need: 2 },
    { part: 'whiskers', points: 3, need: 4 },
  ],
  house: [
    { part: 'roof', points: 4, need: 1 },
    { part: 'walls', points: 3, need: 2 },
    { part: 'floor', points: 3, need: 1 },
  ],
  fish: [
    { part: 'ends', points: 7, need: 2 },
    { part: 'oneEye', points: 3, need: 1 },
  ],
}

export type Scores = Record<Name, number>

export const scoresFrom = (p: Parts): Scores =>
  Object.fromEntries(NAMES.map((n) => [n, Math.round(VOTES[n].reduce((s, v) => s + (v.points * Math.min(p[v.part].length, v.need)) / v.need, 0))])) as Scores

export function look(g: Grid) {
  const maps = allMaps(g)
  const parts = findParts(maps)
  const scores = scoresFrom(parts)
  // The list is fixed: with any score above zero, the toy names the highest, however poor the fit.
  const best = NAMES.reduce((a, b) => (scores[b] > scores[a] ? b : a))
  return { maps, parts, scores, pick: scores[best] > 0 ? best : null }
}

/** Blank out the squares under a gray square whose top left corner is (x, y). */
export const COVER = 7
export const cover = (g: Grid, x: number, y: number): Grid => g.map((v, i) => ((i % SIZE) - x >= 0 && (i % SIZE) - x < COVER && Math.floor(i / SIZE) - y >= 0 && Math.floor(i / SIZE) - y < COVER ? 0 : v))
