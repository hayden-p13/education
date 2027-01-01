// Small helpers for showing the toy.
import { NAMES, SIZE, type Scores } from './spotters'

/** One SVG path covering every marked square. */
export const squares = (g: ArrayLike<number | boolean>) =>
  Array.from({ length: SIZE * SIZE }, (_, i) => (g[i] ? `M${i % SIZE} ${Math.floor(i / SIZE)}h1v1h-1z` : '')).join('')

export const describeScores = (s: Scores) => NAMES.map((n) => `${n} ${s[n]}`).join(', ')
