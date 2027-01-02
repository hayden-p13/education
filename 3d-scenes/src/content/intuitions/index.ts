import { allEntries } from '../registry'
import type { Intuition } from './types'

export type { Intuition } from './types'

// One file per lesson, lessons/m<NN>.tsx, each exporting `intuitions: Intuition[]`; thumbnails may sit beside it in
// m<NN>Pictures.tsx. New files are picked up automatically.
const files = import.meta.glob<{ intuitions?: Intuition[] }>('./lessons/*.tsx', { eager: true })

/** Every named intuition, in lesson reading order, then in file order. */
const lessonRank = (route: string) => allEntries.findIndex((e) => e.path === route)
export const INTUITIONS: Intuition[] = Object.values(files)
  .flatMap((m) => m.intuitions ?? [])
  .map((x, i) => ({ x, i }))
  .sort((a, b) => lessonRank(a.x.lesson) - lessonRank(b.x.lesson) || a.i - b.i)
  .map((r) => r.x)

export const intuitionById: ReadonlyMap<string, Intuition> = new Map(INTUITIONS.map((x) => [x.id, x]))
