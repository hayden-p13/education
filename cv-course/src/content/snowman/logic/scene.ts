// The drawn scene of lesson 02: an apple on a plate, on a striped tablecloth, with a shadow. Seen from above.
// It is drawn in color; the stencil works on the gray version, where brightness runs from 0 (black) to 100 (white).
import { gaussian, rng } from '../../../components/geom'

export const W = 56
export const H = 40
export type Img = number[]
export type Rgb = [number, number, number]

export const grayOf = ([r, g, b]: Rgb): number => Math.round(((0.299 * r + 0.587 * g + 0.114 * b) / 255) * 100)

const CLOTH: Rgb = [110, 170, 215]
const STRIPE: Rgb = [170, 214, 240]
const PLATE: Rgb = [214, 210, 200]
const RING: Rgb = [195, 191, 182]

/** Apple with stem and leaf. r skin, d shaded skin, h shine, s stem, l leaf, o the apple's shadow on the plate. */
const APPLE = [
  '.......s.......',
  '.......s.lll...',
  '.......slllll..',
  '...rrr.s.lrr...',
  '..rrrrrsrrrrr..',
  '.rrhhrrrrrrrrr.',
  '.rhhrrrrrrrrrr.',
  '.rhrrrrrrrrrrdo',
  '.rrrrrrrrrrrrdo',
  '.rrrrrrrrrrrddo',
  '..rrrrrrrrrddo.',
  '..rrrrrrrrrddo.',
  '...rrrrrrrrroo.',
  '....rrrorrro...',
  '.....ooo.ooo...',
]
const APPLE_AT = { x: 14, y: 12 }
const APPLE_COLORS: Record<string, Rgb> = {
  r: [240, 100, 76],
  d: [232, 95, 72],
  h: [248, 170, 150],
  s: [175, 130, 80],
  l: [95, 175, 70],
  o: [190, 186, 178],
}

export const isStripe = (x: number): boolean => x % 11 < 3
/** The first column that lies in the big shadow, row by row: a slanting edge, cast by something outside the picture. */
export const shadowEdge = (y: number): number => Math.round(46 - 0.5 * y)
/** A cast shadow dims whatever it falls on by the same share. */
const SHADE = 0.6

/** Is this square covered by the plate or by the thin shadow the plate throws, down and to the right? */
export const nearPlate = (x: number, y: number): boolean => Math.hypot(x - 21, y - 20) <= 15.3 || Math.hypot(x - 22.3, y - 21.3) <= 15.3

const darker = ([r, g, b]: Rgb, f: number): Rgb => [Math.round(r * f), Math.round(g * f), Math.round(b * f)]

/** The table before the big shadow falls on it. */
function lit(x: number, y: number): Rgb {
  const d = Math.hypot(x - 21, y - 20)
  if (d <= 15.3) return d > 11 && d <= 12.2 ? RING : PLATE
  const cloth = isStripe(x) ? STRIPE : CLOTH
  return nearPlate(x, y) ? darker(cloth, 0.94) : cloth
}

function color(x: number, y: number): Rgb {
  const apple = APPLE_COLORS[APPLE[y - APPLE_AT.y]?.[x - APPLE_AT.x]]
  if (apple) return apple
  return x >= shadowEdge(y) ? darker(lit(x, y), SHADE) : lit(x, y)
}

export const SCENE_COLOR: Rgb[] = Array.from({ length: W * H }, (_, i) => color(i % W, Math.floor(i / W)))
export const SCENE: Img = SCENE_COLOR.map(grayOf)

export const at = (img: Img, x: number, y: number): number =>
  img[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))]

/** Grain, as in a photo taken in poor light. `amount` is the typical size of the error. Seeded, so it never flickers. */
export function addGrain(img: Img, amount: number, seed = 7): Img {
  if (amount === 0) return img
  const r = rng(seed)
  return img.map((v) => Math.round(Math.min(100, Math.max(0, v + amount * gaussian(r)))))
}
