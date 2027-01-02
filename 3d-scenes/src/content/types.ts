import type { ComponentType, LazyExoticComponent } from 'react'

export type Heading = { id: string; text: string }

export type Part = 1 | 2 | 3 | 4 | 5 | 6

export type RouteEntry = {
  path: string // e.g. "/course/09-one-splat"
  order: number
  number: string // "01" to "20"
  title: string // sidebar + page title
  short?: string // sidebar label if shorter
  chips?: string[]
  goal?: string // the question the lesson answers, or its goal
  part: Part
  prereqs?: string[] // "Builds on": lesson paths a lesson truly needs, all earlier
  related?: string[] // "Related": optional helpful pages, earlier or later
  background?: string[] // pages in sibling courses, keys of OTHER_COURSE_PAGES
  minutes?: number // computed at build time (scripts/readingTime.ts); unset for skeletons
  upgraded?: true // built in the upgraded lesson format; counted on the home page via scripts/lessonMeta.mjs
  status?: 'skeleton' // not written yet: never counted as finished or upgraded
  headings: Heading[] // h3s: search + mini TOC
  Component: LazyExoticComponent<ComponentType>
}
