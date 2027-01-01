// Lesson 06: a pinhole camera. The eye (or lens) is one point; a point at depth z lands on a window at
// distance f in front of it at (f*x/z, f*y/z). Everything the lesson draws comes from that rule.

export type P2 = [number, number]
export type P3 = [number, number, number]

export const project = ([x, y, z]: P3, f = 1): P2 => [(f * x) / z, (f * y) / z]

// Play 1: a cube-shaped block held at eye height, a little to the right. Lengths in centimeters.
export type Block = { size: number; dist: number }
export const SIZES = { min: 2, max: 12, step: 1 }
export const DISTS = { min: 15, max: 80, step: 5 }
export const TARGET: Block = { size: 4, dist: 20 }
export const START: Block = { size: 9, dist: 30 }
/** How far right of straight ahead the block sits, per cm of distance. */
export const ASIDE = 0.18

/** The faces the eye can see, as corner points in the world. `side` is null when it faces away. */
export function blockFaces({ size, dist }: Block): { front: P3[]; side: P3[] | null } {
  const h = size / 2
  const [left, right, near, far] = [ASIDE * dist - h, ASIDE * dist + h, dist - h, dist + h]
  return {
    front: [[left, h, near], [right, h, near], [right, -h, near], [left, -h, near]],
    side: left > 0 ? [[left, h, far], [left, h, near], [left, -h, near], [left, -h, far]] : null,
  }
}

/** What gets traced on the window: the same faces, projected. */
export function trace(block: Block) {
  const { front, side } = blockFaces(block)
  return { front: front.map((p) => project(p)), side: side?.map((p) => project(p)) ?? null }
}

export const sameTrace = (a: Block, b: Block) => Math.abs(a.size / a.dist - b.size / b.dist) < 1e-9
export const sameBlock = (a: Block, b: Block) => a.size === b.size && a.dist === b.dist

// Play 2: a camera straight above a plate. y is the height above the table.
export const CAMERA = 30
export const THICK = 1.2
export const COIN = 2.4
export const PLATE = 16
export const STACKS = [1, 3, 5]
/** The width the top of the stack covers, read as if it lay on the table. */
export const SEEN = 12

/** The width a flat round thing at this height covers in the photo, in table centimeters. */
export const seenWidth = (width: number, height: number) => project([width, 0, CAMERA - height], CAMERA)[0]

/** A stack of `n` pancakes, sized so that its top covers exactly SEEN in the photo. */
export const stack = (n: number) => ({ n, height: n * THICK, width: (SEEN * (CAMERA - n * THICK)) / CAMERA })

/** What the photo holds of the stack: each pancake's apparent width, bottom to top. */
export const photoOfStack = (n: number) => Array.from({ length: n }, (_, i) => seenWidth(stack(n).width, (i + 1) * THICK))

/** The width you get by counting coins across something in the photo. */
export const coinReading = (seen: number) => (seen / seenWidth(COIN, 0)) * COIN
