import { at, H, isStripe, nearPlate, shadowEdge, W, type Img } from './scene'

/** 'across' compares right with left, 'down' compares bottom with top, 'average' smooths. */
export type StencilKind = 'across' | 'down' | 'average'

export const STENCILS: Record<StencilKind, number[][]> = {
  across: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]],
  down: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]],
  average: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map((row) => row.map((v) => v / 9)),
}

/** What the stencil gives at one spot: each number under it, times the sign or weight in that square, all added up. */
export function responseAt(img: Img, kind: StencilKind, x: number, y: number): number {
  let sum = 0
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) sum += STENCILS[kind][i][j] * at(img, x + j - 1, y + i - 1)
  return sum
}

export const responseMap = (img: Img, kind: StencilKind): number[] =>
  Array.from({ length: W * H }, (_, i) => responseAt(img, kind, i % W, Math.floor(i / W)))

/** Smoothing: the average stencil, applied `passes` times. */
export function smooth(img: Img, passes: number): Img {
  let out = img
  for (let p = 0; p < passes; p++) out = responseMap(out, 'average')
  return out
}

/** The plus and minus piles under the left-to-right stencil, for showing the sum. */
export function piles(img: Img, x: number, y: number) {
  const column = (dx: number) => [-1, 0, 1].map((dy) => at(img, x + dx, y + dy))
  const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
  const minus = column(-1)
  const skipped = column(0)
  const plus = column(1)
  return { minus, skipped, plus, minusSum: sum(minus), plusSum: sum(plus), response: sum(plus) - sum(minus) }
}

/** Places the lesson talks about, as stencil centers. */
export const SPOTS = {
  table: { x: 17, y: 2, label: 'Bare cloth' },
  plate: { x: 6, y: 20, label: 'Edge of the plate' },
  stripe: { x: 10, y: 2, label: 'Stripe on the cloth' },
  shadow: { x: 40, y: 12, label: 'Edge of the shadow' },
} as const

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)

/** The strongest response (either sign) in a small window. */
const strongest = (map: number[], xs: number[], ys: number[]) =>
  Math.max(...ys.flatMap((y) => xs.map((x) => Math.abs(map[y * W + x]))))
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length

/** Rows where the shadow's edge runs over plain cloth, so no stripe or plate mixes into its number. */
const SHADOW_ROWS = range(1, H - 2).filter((y) =>
  [-2, -1, 0, 1].every((dx) => !isStripe(shadowEdge(y) + dx) && [-1, 0, 1].every((dy) => !nearPlate(shadowEdge(y) + dx, y + dy))),
)

/**
 * How strong the response is at three places: along the plate's left edge, along the shadow's edge,
 * and on bare cloth, where there is nothing to find.
 */
export function strengths(map: number[]) {
  return {
    plate: mean(range(18, 22).map((y) => strongest(map, range(4, 8), [y]))),
    shadow: mean(SHADOW_ROWS.map((y) => strongest(map, [shadowEdge(y) - 1, shadowEdge(y)], [y]))),
    bare: Math.max(
      strongest(map, range(5, 8), [1, 2, 3, H - 3, H - 2]),
      strongest(map, range(38, 41), [1, 2, 3]),
    ),
  }
}
