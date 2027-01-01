// Lesson 01's pictures, as plain numbers. Gray runs from 0 (black) to 100 (white); color numbers run 0 to 255.
import { grayOf, type Rgb } from './scene'

/** The shade that shows a gray number. */
export const gray = (v: number) => `hsl(0 0% ${v}%)`

/** The tiny picture: a dark heart on a light ground, 8 squares each way. */
export const TINY = 8
export const HEART: number[] = [
  86, 82, 88, 84, 85, 89, 81, 87,
  83, 31, 24, 85, 82, 27, 33, 84,
  29, 22, 26, 21, 25, 23, 28, 32,
  26, 24, 21, 27, 22, 26, 24, 30,
  82, 28, 23, 25, 21, 24, 29, 86,
  87, 85, 27, 22, 26, 31, 83, 81,
  84, 88, 82, 30, 28, 85, 87, 83,
  81, 86, 84, 89, 82, 84, 86, 88,
]

const CLOTH: Rgb = [208, 204, 192]
const UNDER: Rgb = [164, 157, 148]
const RED: Rgb = [200, 40, 45]
const DARK_RED: Rgb = [163, 27, 36]
const SHINE: Rgb = [232, 125, 112]
const STEM: Rgb = [96, 60, 30]
const LEAF: Rgb = [40, 122, 40]
const VEIN: Rgb = [128, 182, 84]

const oval = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, turn = 0): number => {
  const c = Math.cos(turn)
  const s = Math.sin(turn)
  const u = (x - cx) * c + (y - cy) * s
  const v = (y - cy) * c - (x - cx) * s
  return (u / rx) ** 2 + (v / ry) ** 2
}

function nearSegment(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)))
  return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))
}

const inApple = (x: number, y: number): boolean =>
  oval(x, y, 0.37, 0.56, 0.23, 0.23) <= 1 ||
  oval(x, y, 0.63, 0.56, 0.23, 0.23) <= 1 ||
  oval(x, y, 0.42, 0.67, 0.2, 0.2) <= 1 ||
  oval(x, y, 0.58, 0.67, 0.2, 0.2) <= 1

/** The drawn apple at any point of a unit square, x to the right and y down. */
export function appleColor(x: number, y: number): Rgb {
  const stem = Math.min(nearSegment(x, y, 0.5, 0.37, 0.505, 0.26), nearSegment(x, y, 0.505, 0.26, 0.55, 0.14))
  if (stem <= 0.022) return STEM
  if (oval(x, y, 0.68, 0.22, 0.15, 0.072, -0.42) <= 1) return nearSegment(x, y, 0.56, 0.272, 0.78, 0.176) <= 0.007 ? VEIN : LEAF
  if (inApple(x, y)) {
    if (oval(x, y, 0.33, 0.5, 0.055, 0.09, 0.6) <= 1) return SHINE
    return oval(x, y, 0.42, 0.54, 0.34, 0.33) > 1 ? DARK_RED : RED
  }
  if (oval(x, y, 0.53, 0.86, 0.34, 0.055) <= 1) return UNDER
  return CLOTH
}

const cache = new Map<number, Rgb[]>()
/** The apple as a photo `n` squares each way: each square is the average of what falls inside it. */
export function applePhoto(n: number): Rgb[] {
  let photo = cache.get(n)
  if (photo) return photo
  const k = Math.max(3, Math.ceil(192 / n))
  photo = Array.from({ length: n * n }, (_, i) => {
    const sum: Rgb = [0, 0, 0]
    for (let a = 0; a < k; a++)
      for (let b = 0; b < k; b++) {
        const c = appleColor(((i % n) + (b + 0.5) / k) / n, (Math.floor(i / n) + (a + 0.5) / k) / n)
        sum[0] += c[0]
        sum[1] += c[1]
        sum[2] += c[2]
      }
    return sum.map((v) => Math.round(v / (k * k))) as Rgb
  })
  cache.set(n, photo)
  return photo
}

export const appleGray = (n: number): number[] => applePhoto(n).map(grayOf)

/** The same amount added to every number, kept between 0 and 100. */
export const brighten = (img: number[], add: number): number[] => img.map((v) => Math.min(100, Math.max(0, v + add)))

/** Squares each way that the detail slider offers. */
export const DETAIL = [4, 8, 16, 32, 64, 128]
export const MAX_BRIGHTNESS = 20

/** Color photo of the last play, and two spots on it (square numbers). */
export const COLOR_N = 32
export const SPOT_APPLE = 19 * COLOR_N + 17
export const SPOT_LEAF = 5 * COLOR_N + 21
