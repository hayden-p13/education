import { describe, expect, it } from 'vitest'
import { PARTS } from './course'
import { OTHER_COURSE_PAGES } from './otherCourses'
import { allEntries, findEntry, isSkeleton, neighbours } from './registry'
import type { RouteEntry } from './types'

// The routes are fixed by docs/BRIEF.md, in reading order, grouped by part.
const ROUTES = [
  ['01-from-video-to-room', '02-five-ways-to-store-a-scene', '03-coordinates-and-scale'],
  ['04-filming-and-picking-frames', '05-finding-the-cameras', '06-building-a-surface'],
  ['07-nerf', '08-grids-and-neural-surfaces'],
  ['09-one-splat', '10-drawing-millions', '11-training-splats', '12-fixing-the-weak-spots'],
  ['13-formats-and-tools', '14-memory-and-speed', '15-is-it-any-good'],
  ['16-which-splats-are-the-sofa', '17-from-request-to-action', '18-placing-an-object', '19-making-it-belong', '20-the-chat-loop'],
]

/** "Builds on" links that do not point at an earlier lesson. */
const forward = (entries: RouteEntry[]) =>
  entries.flatMap((e) =>
    (e.prereqs ?? []).filter((p) => !((entries.find((t) => t.path === p)?.order ?? Infinity) < e.order)).map((p) => `${e.path} -> ${p}`),
  )

describe('registry', () => {
  it('has the 20 fixed routes in their six parts', () => {
    expect(PARTS.map((p) => p.part)).toEqual([1, 2, 3, 4, 5, 6])
    ROUTES.forEach((slugs, i) => {
      expect(allEntries.filter((e) => e.part === i + 1).map((e) => e.path)).toEqual(slugs.map((s) => `/course/${s}`))
    })
    expect(allEntries).toHaveLength(20)
  })
  it('numbers lessons 01 to 20 in reading order, matching the route', () => {
    allEntries.forEach((e, i) => {
      expect(e.order, e.path).toBe(i + 1)
      expect(e.number).toBe(String(i + 1).padStart(2, '0'))
      expect(e.path.startsWith(`/course/${e.number}-`), e.path).toBe(true)
    })
  })
  it('never lets a lesson build on itself or a later one', () => {
    expect(forward(allEntries)).toEqual([])
  })
  it('would catch a link to a later or unknown lesson', () => {
    const [a, b] = allEntries
    expect(forward([{ ...a, prereqs: [b.path] }, b])).toHaveLength(1)
    expect(forward([{ ...a, prereqs: ['/course/nope'] }])).toHaveLength(1)
  })
  it('resolves every Related link, never to itself or a Builds on page', () => {
    for (const e of allEntries)
      for (const p of e.related ?? []) {
        expect(findEntry(p), `${e.path} -> ${p}`).toBeDefined()
        expect(p, e.path).not.toBe(e.path)
        expect(e.prereqs ?? [], e.path).not.toContain(p)
      }
  })
  it('only lists background pages that otherCourses.ts knows', () => {
    for (const e of allEntries) for (const k of e.background ?? []) expect(k in OTHER_COURSE_PAGES, `${e.path} -> ${k}`).toBe(true)
  })
  it('keeps heading ids unique within a page', () => {
    for (const e of allEntries) expect(new Set(e.headings.map((h) => h.id)).size, e.path).toBe(e.headings.length)
  })
  it('never counts a skeleton as upgraded or gives it a reading time', () => {
    for (const e of allEntries.filter(isSkeleton)) {
      expect(e.upgraded, e.path).toBeUndefined()
      expect(e.minutes, e.path).toBeUndefined()
    }
  })
  it('chains previous and next in reading order', () => {
    expect(neighbours(allEntries[0].path).prev).toBeUndefined()
    expect(neighbours(allEntries[2].path).next?.number).toBe('04')
    expect(neighbours(allEntries[19].path).next).toBeUndefined()
  })
})
