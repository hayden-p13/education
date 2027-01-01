// Lesson 07: two pinhole cameras side by side, facing the same way, and a very small patch matcher.
// Distances are in meters, picture positions in pixels. x goes right, y goes down, z goes away from the cameras.

export const W = 320
export const H = 180
/** The zoom of both cameras, in pixels. */
export const F = 280
export const WALL_Z = 4

export type Side = 'left' | 'right'
/** The two cameras sit half the gap to each side and both look straight ahead. */
export const cameraX = (side: Side, gap: number) => (side === 'left' ? -gap / 2 : gap / 2)
export const project = (x: number, y: number, z: number, camX: number) => ({ u: W / 2 + (F * (x - camX)) / z, v: H / 2 + (F * y) / z })
/** How many pixels a point moves between the left and the right picture. */
export const shiftOf = (gap: number, z: number) => (F * gap) / z
export const distanceFromShift = (gap: number, shift: number) => (F * gap) / shift
/** The distances that fit if the shift is read one pixel too large or too small. */
export const oneDotRange = (gap: number, z: number) => {
  const d = shiftOf(gap, z)
  return { near: distanceFromShift(gap, d + 1), far: d > 1 ? distanceFromShift(gap, d - 1) : Infinity }
}

export const MUG = { w: 0.24, h: 0.24 }
/** Left edge, top, width and height of the mug's body in one picture. */
export function mugRect(x: number, z: number, camX: number) {
  const { u, v } = project(x - MUG.w / 2, -MUG.h / 2, z, camX)
  return { u, v, w: (F * MUG.w) / z, h: (F * MUG.h) / z }
}
/** Play 1: the reader moves the mug; the gap stays fixed. */
export const VIEWS = { gap: 0.1, mugX: 0, near: 0.6, far: 2.5, clock: { x: 1.4, y: -0.62, r: 0.18 } }
/** Play 2: the mug stays put; the reader changes the gap. Every 3 cm moves the mug by exactly 7 pixels. */
export const LAB = {
  mugX: 0.15,
  mugZ: 1.2,
  gaps: { min: 0.03, max: 0.3, step: 0.03 },
  clock: { x: 1.5, y: -0.62, r: 0.18 },
  star: { x: -0.1, y: 0, r: 0.12 },
  /** Height of the line along which the matcher looks, below the handle. */
  rowY: 0.09,
}

/** Which part of the star (by width) the mug hides from one camera. The mug covers the star's whole height. */
export function starHidden(gap: number, side: Side) {
  const cam = cameraX(side, gap)
  const { star, mugX, mugZ } = LAB
  const left = project(star.x - star.r, 0, WALL_Z, cam).u
  const right = project(star.x + star.r, 0, WALL_Z, cam).u
  const mugLeft = project(mugX - MUG.w / 2, 0, mugZ, cam).u
  const mugRight = project(mugX + MUG.w / 2, 0, mugZ, cam).u
  return Math.max(0, Math.min(right, mugRight) - Math.max(left, mugLeft)) / (right - left)
}

// ---- The matcher. It sees only two rows of brightness numbers, one per picture. ----

export type Paint = 'striped' | 'plain'
export const WALL_GRAY = 224
export const PLAIN_GRAY = 112
/** Irregular upright stripes: where each starts (0 = left side of the mug, 1 = right side) and how bright it is. */
export const STRIPES: [number, number][] = [
  [0, 60], [0.09, 170], [0.2, 100], [0.25, 40], [0.39, 140], [0.47, 80], [0.6, 180], [0.66, 50], [0.75, 130], [0.89, 70],
]
const stripeAt = (t: number) => STRIPES.reduce((g, [start, gray]) => (t >= start ? gray : g), STRIPES[0][1])

/** One row of the picture, through the lower part of the mug. */
export function row(side: Side, gap: number, paint: Paint): number[] {
  const cam = cameraX(side, gap)
  const mugLeft = LAB.mugX - MUG.w / 2
  const SUB = 8
  return Array.from({ length: W }, (_, px) => {
    let sum = 0
    for (let k = 0; k < SUB; k++) {
      const x = cam + ((px + (k + 0.5) / SUB - W / 2) * LAB.mugZ) / F
      const t = (x - mugLeft) / MUG.w
      sum += t < 0 || t >= 1 ? WALL_GRAY : paint === 'plain' ? PLAIN_GRAY : stripeAt(t)
    }
    return sum / SUB
  })
}

export const HALF = 6
const MAX_SHIFT = 90
const TOLERANCE = 2

/**
 * Take the little frame around pixel x of the left row and try it at every shift along the right row.
 * Returns every shift that fits about as well as the best one. `found` means they all sit together.
 */
export function match(left: number[], right: number[], x: number) {
  const costs: number[] = []
  for (let d = 0; d <= MAX_SHIFT && x - d - HALF >= 0; d++) {
    let sum = 0
    for (let i = -HALF; i <= HALF; i++) sum += Math.abs(left[x + i] - right[x - d + i])
    costs.push(sum / (2 * HALF + 1))
  }
  const best = Math.min(...costs)
  const fits = costs.flatMap((c, d) => (c <= best + TOLERANCE ? [d] : []))
  const min = fits[0]
  const max = fits[fits.length - 1]
  return { min, max, found: max - min <= 2, shift: costs.indexOf(best) }
}

export const SPOTS = { first: 20, last: 300 }
export type Spot = 'middle' | 'edge' | 'wall' | number
/** The pixel of the left picture that a spot means. The mug moves in the left picture when the gap changes. */
export function spotX(spot: Spot, gap: number) {
  if (typeof spot === 'number') return Math.min(SPOTS.last, Math.max(SPOTS.first, Math.round(spot)))
  const cam = cameraX('left', gap)
  if (spot === 'wall') return 70
  return Math.round(project(spot === 'edge' ? LAB.mugX - MUG.w / 2 : LAB.mugX, 0, LAB.mugZ, cam).u)
}
