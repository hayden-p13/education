// The kinds used to color the map. We chose them afterwards, from our own word list:
// the program that made the positions never saw them.
import { MAP_WORDS } from './mapData'

export type Shape = 'circle' | 'square' | 'triangle' | 'diamond' | 'plus' | 'down' | 'ring'
export type Kind = { id: string; name: string; shape: Shape }

export const KINDS: Kind[] = [
  { id: 'animals', name: 'animals', shape: 'circle' },
  { id: 'food', name: 'food', shape: 'square' },
  { id: 'weather', name: 'weather', shape: 'triangle' },
  { id: 'places', name: 'places', shape: 'diamond' },
  { id: 'things', name: 'things', shape: 'plus' },
  { id: 'actions', name: 'actions', shape: 'down' },
  { id: 'describing', name: 'describing words', shape: 'ring' },
]

const FROM_GROUP: Record<string, string> = { town: 'places', nature: 'places', home: 'things', clothes: 'things', travel: 'things', doing: 'actions' }
export const kindId = (group: string) => FROM_GROUP[group] ?? group
export const kindOf = (group: string) => KINDS.find((k) => k.id === kindId(group))!

const NEAR = 110
const close = (a: number, b: number) => Math.hypot(MAP_WORDS[a].x - MAP_WORDS[b].x, MAP_WORDS[a].y - MAP_WORDS[b].y) < NEAR

/** For each kind, the word with the most words of its own kind around it: where its name is written. */
export const KIND_SPOTS: { kind: Kind; word: number }[] = KINDS.map((kind) => {
  const mine = MAP_WORDS.map((_, i) => i).filter((i) => kindId(MAP_WORDS[i].g) === kind.id)
  const crowd = (i: number) => mine.filter((j) => close(i, j)).length
  return { kind, word: mine.reduce((best, i) => (crowd(i) > crowd(best) ? i : best)) }
})

/** Of each word's six nearest neighbors (found with all the numbers), the share that are its own kind. */
export function togetherness(id: string): number {
  const mine = MAP_WORDS.filter((w) => kindId(w.g) === id)
  return mine.reduce((sum, w) => sum + w.n.filter((i) => kindId(MAP_WORDS[i].g) === id).length / w.n.length, 0) / mine.length
}
