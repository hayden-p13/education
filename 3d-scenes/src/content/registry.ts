import { entries as part1 } from './part1'
import { entries as part2 } from './part2'
import { entries as part3 } from './part3'
import { entries as part4 } from './part4'
import { entries as part5 } from './part5'
import { entries as part6 } from './part6'
import { readingMinutes } from './readingTime'
import type { RouteEntry } from './types'

/** Every lesson, in reading order. Skeletons show no reading time. */
export const allEntries: RouteEntry[] = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6]
  .sort((a, b) => a.order - b.order)
  .map((e) => ({ ...e, minutes: e.status === 'skeleton' ? undefined : readingMinutes(e.path) }))

export const isSkeleton = (e: RouteEntry): boolean => e.status === 'skeleton'

const byPath = new Map(allEntries.map((e) => [e.path, e]))
export const findEntry = (path: string): RouteEntry | undefined => byPath.get(path)

export function neighbours(path: string): { prev?: RouteEntry; next?: RouteEntry; index: number } {
  const index = allEntries.findIndex((e) => e.path === path)
  return { prev: allEntries[index - 1], next: index < 0 ? undefined : allEntries[index + 1], index }
}

/** Resolved prerequisite ("Builds on") entries of a page. */
export const prereqEntries = (entry: RouteEntry): RouteEntry[] => resolve(entry.prereqs)

/** Resolved optional "Related" entries of a page. */
export const relatedEntries = (entry: RouteEntry): RouteEntry[] => resolve(entry.related)

function resolve(paths: string[] | undefined): RouteEntry[] {
  return (paths ?? []).flatMap((p) => {
    const e = byPath.get(p)
    return e ? [e] : []
  })
}
