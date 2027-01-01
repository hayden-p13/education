// Screen geometry of the flat word map: where dots go, which dot a tap means, and where
// labels can sit without covering each other. No React, so the tests can check every state.
import { MAP_WORDS, NEW_WORDS, type MapWord } from './mapData'

export type Pt = { x: number; y: number }
export type Size = { width: number; height: number }
export type Box = { x: number; y: number; w: number; h: number }

export const FONT = 13
/** IBM Plex Mono is 0.6 em wide per letter, so a label's width is known without measuring. */
const LETTER = FONT * 0.6
const LABEL_H = FONT + 6
const PAD = 14
const WIDE = 560

export const mapSize = (width: number): Size => ({ width, height: Math.round(width < WIDE ? Math.max(width * 1.2, 360) : width * 0.66) })

/** Wide screens show the same picture lying on its side. */
export function toScreen(w: Pick<MapWord, 'x' | 'y'>, s: Size): Pt {
  const [u, v] = s.width < WIDE ? [w.x, w.y] : [w.y, w.x]
  return { x: PAD + (u / 1000) * (s.width - 2 * PAD), y: PAD + (v / 1000) * (s.height - 2 * PAD) }
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y)

/** The k map words whose dots are closest to a point on screen, closest first. */
export function nearestDots(p: Pt, s: Size, k: number): number[] {
  return MAP_WORDS.map((w, i) => [dist(p, toScreen(w, s)), i] as const)
    .sort((a, b) => a[0] - b[0])
    .slice(0, k)
    .map(([, i]) => i)
}

/** How many of a word's real neighbors are among the dots closest to a spot. */
export function caught(spot: Pt, word: MapWord, s: Size): number {
  const near = nearestDots(spot, s, word.n.length)
  return word.n.filter((i) => near.includes(i)).length
}

export type Ask = { key: string; text: string; at: Pt }
export type Label = Ask & Box & { tied: boolean }

const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/** Places labels in the order given, each as near its dot as it can go without covering an
 *  earlier label or a highlighted dot. A label that ends up away from its dot is `tied` to it
 *  with a line. One that fits nowhere is left out. */
export function placeLabels(asks: Ask[], s: Size, keepClear: Pt[] = asks.map((a) => a.at)): Label[] {
  const taken: Box[] = keepClear.map((p) => ({ x: p.x - 4, y: p.y - 4, w: 8, h: 8 }))
  const out: Label[] = []
  for (const ask of asks) {
    const w = Math.ceil(ask.text.length * LETTER) + 8
    let found: Label | undefined
    for (let r = 0; r <= 160 && !found; r += 8) {
      for (const turn of [0, 180, 270, 90, 315, 225, 45, 135, 292, 248, 68, 112, 338, 202, 22, 158]) {
        const c = Math.cos((turn * Math.PI) / 180)
        const n = Math.sin((turn * Math.PI) / 180)
        // the label's middle sits r beyond touching distance, in this direction
        const x = ask.at.x + c * (r + 6 + w / 2) - w / 2
        const y = ask.at.y + n * (r + 6 + LABEL_H / 2) - LABEL_H / 2
        const box = { x, y, w, h: LABEL_H }
        if (x < 0 || y < 0 || x + w > s.width || y + LABEL_H > s.height) continue
        if (taken.some((t) => overlap(t, box))) continue
        found = { ...ask, ...box, tied: r > 0 }
        break
      }
    }
    if (found) {
      out.push(found)
      taken.push(found)
    }
  }
  return out
}

export const indexOf = (w: string) => MAP_WORDS.findIndex((x) => x.w === w)
export const newWord = (w: string) => NEW_WORDS.find((x) => x.w === w)!

/** A few signposts, so the map can be read before anything is tapped. */
export const SIGNPOSTS = ['dog', 'bread', 'rain', 'school', 'kitchen', 'car', 'river', 'shirt', 'walk', 'big', 'hot']
/** Words still named beside the kinds while a new word is being placed. */
export const PLACE_SIGNS = ['dog', 'walk', 'give', 'hot']
