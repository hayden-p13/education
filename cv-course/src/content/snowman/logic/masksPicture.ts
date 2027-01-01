// The drawn pictures of lesson 05, pixel by pixel: an apple, a mug and a glass on a table, and two apples that touch.
import type { Rgb } from './scene'

export const MW = 64
export const MH = 44
export const id = (x: number, y: number) => y * MW + x

const square = (i: number) => `M${i % MW} ${Math.floor(i / MW)}h1v1h-1z`
export const area = (cells: Iterable<number>) => Array.from(cells, square).join('')

/** The sides of mask pixels that face a pixel outside the mask. */
export function outline(mask: Set<number>): string {
  let d = ''
  for (const i of mask) {
    const x = i % MW
    const y = Math.floor(i / MW)
    if (!mask.has(i - MW)) d += `M${x} ${y}h1`
    if (!mask.has(i + MW)) d += `M${x} ${y + 1}h1`
    if (x === 0 || !mask.has(i - 1)) d += `M${x} ${y}v1`
    if (x === MW - 1 || !mask.has(i + 1)) d += `M${x + 1} ${y}v1`
  }
  return d
}

/** A run of pixels on one row: [row, first column, last column]. */
export type Run = [y: number, x0: number, x1: number]
export const pixels = (runs: Run[], dx = 0, dy = 0): number[] =>
  runs.flatMap(([y, x0, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, k) => id(x0 + k + dx, y + dy)))

/** Apple body, 19 wide and 16 tall, with a dimple at the top and a small one underneath. */
const APPLE: Run[] = [
  [0, 3, 7], [0, 11, 15], [1, 2, 8], [1, 10, 16], [2, 1, 17],
  ...[3, 4, 5, 6, 7, 8, 9].map((y): Run => [y, 0, 18]),
  [10, 1, 17], [11, 1, 17], [12, 2, 16], [13, 3, 15], [14, 4, 14], [15, 5, 8], [15, 10, 13],
]
const STEM: Run[] = [[-4, 11, 11], [-3, 10, 11], [-2, 10, 10], [-1, 9, 10], [0, 9, 9], [1, 9, 9]]
const LEAF: Run[] = [[-5, 14, 16], [-4, 13, 18], [-3, 12, 18], [-2, 12, 17], [-1, 13, 15]]
const RIB: Run[] = [[-2, 12, 13], [-3, 14, 15], [-4, 16, 17]]
const SHINE: Run[] = [[3, 4, 5], [4, 3, 4], [5, 3, 3], [6, 3, 3]]

export type Apple = { skin: number[]; stem: number[]; leaf: number[] }

/** Paint one apple with its top left corner at (ax, ay) and say which pixels are which. */
export function paintApple(img: Rgb[], ax: number, ay: number): Apple {
  const skin = pixels(APPLE, ax, ay)
  for (const i of skin) {
    const dx = (i % MW) - ax - 8
    const dy = Math.floor(i / MW) - ay - 6
    const far = Math.hypot(dx, dy)
    img[i] = far > 9 ? [140, 14, 30] : dx + dy > 6 ? [172, 20, 36] : [208, 34, 44]
  }
  for (const i of pixels(SHINE, ax, ay)) img[i] = [255, 176, 164]
  const stem = pixels(STEM, ax, ay)
  for (const i of stem) img[i] = [92, 56, 26]
  const leaf = pixels(LEAF, ax, ay)
  for (const i of leaf) img[i] = [62, 148, 52]
  for (const i of pixels(RIB, ax, ay)) img[i] = [150, 208, 100]
  return { skin, stem, leaf }
}

const WALL: Rgb = [198, 210, 222]
const TABLE: Rgb = [176, 128, 82]
const GRAIN: Rgb = [160, 114, 72]
export const TABLE_TOP = 30

export function emptyTable(): Rgb[] {
  return Array.from({ length: MW * MH }, (_, i) => {
    const x = i % MW
    const y = Math.floor(i / MW)
    if (y < TABLE_TOP) return WALL
    return y % 4 === 1 && (x + y * 7) % 23 < 15 ? GRAIN : TABLE
  })
}

export const AT = { apple: { x: 3, y: 21 } }

export const MUG: Run[] = [
  ...Array.from({ length: 17 }, (_, k): Run => [18 + k, 27, 40]),
  [35, 28, 39],
]
export const COFFEE: Run[] = [[18, 30, 37], [19, 28, 39], [20, 30, 37]]
export const HANDLE: Run[] = [
  [21, 41, 44], [22, 41, 45], [23, 44, 46], [24, 45, 46], [25, 45, 46], [26, 45, 46], [27, 45, 46], [28, 44, 46], [29, 41, 45], [30, 41, 44],
]
/** The background seen through the handle. */
export const HANDLE_HOLE: Run[] = [[23, 41, 43], [24, 41, 44], [25, 41, 44], [26, 41, 44], [27, 41, 44], [28, 41, 43]]

export const BOWL: Run[] = [
  [11, 51, 61], ...[12, 13, 14, 15, 16, 17].map((y): Run => [y, 50, 62]), [18, 51, 61], [19, 52, 60], [20, 54, 58],
]
export const GLASS_STEM: Run[] = [...Array.from({ length: 12 }, (_, k): Run => [21 + k, 56, 56]), [33, 54, 58], [34, 51, 61]]

/** The table with the apple, the mug and the glass. */
export function tablePicture(): Rgb[] {
  const img = emptyTable()
  const paint = (runs: Run[], c: Rgb) => {
    for (const i of pixels(runs)) img[i] = c
  }
  // the shadows under the apple and the mug
  paint([[37, 8, 23]], [128, 88, 54])
  paint([[36, 29, 43]], [128, 88, 54])
  paintApple(img, AT.apple.x, AT.apple.y)
  paint(MUG, [36, 110, 160])
  paint([[21, 29, 30], [22, 29, 29], [23, 29, 29], [24, 29, 29]], [120, 180, 214])
  paint([[17, 29, 38], [21, 29, 38]], [226, 234, 240])
  paint([[18, 29, 29], [18, 38, 38], [19, 27, 27], [19, 40, 40], [20, 29, 29], [20, 38, 38]], [226, 234, 240])
  paint(COFFEE, [78, 46, 28])
  paint(HANDLE, [36, 110, 160])
  // glass: mostly what is behind it, with a faint tint, a rim and highlights
  for (const i of pixels(BOWL)) img[i] = img[i].map((v, k) => Math.round(v * 0.82 + [235, 245, 250][k] * 0.18)) as Rgb
  paint([[11, 51, 61]], [246, 250, 252])
  paint([[12, 50, 50], [13, 50, 50], [14, 50, 50], [15, 50, 50], [16, 50, 50], [17, 50, 50], [18, 51, 51], [19, 52, 53], [20, 54, 55]], [112, 134, 152])
  paint([[12, 62, 62], [13, 62, 62], [14, 62, 62], [15, 62, 62], [16, 62, 62], [17, 62, 62], [18, 61, 61], [19, 59, 60], [20, 57, 58]], [112, 134, 152])
  paint([[13, 52, 52], [14, 52, 52], [15, 52, 52], [16, 53, 53]], [255, 255, 255])
  paint(GLASS_STEM, [112, 134, 152])
  return img
}
