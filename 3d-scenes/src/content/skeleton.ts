// The shape of a lesson that is not written yet. Data only (plain strings), one file per part: part<N>/skeletons.ts.
import { heads } from './slug'
import type { RouteEntry } from './types'

export type PlannedItem = { title: string; about?: string }

export type Section = {
  title: string
  /** "This section will cover" bullets. */
  covers?: string[]
}

export type Skeleton = {
  title: string
  /** Sidebar and breadcrumb label, if the title is long. */
  short?: string
  /** The question the lesson opens with. Shown under the title. */
  question: string
  chips?: string[]
  /** "Builds on": paths of earlier lessons only (a test enforces it). */
  buildsOn: string[]
  /** Optional helpful lessons, earlier or later. */
  related?: string[]
  /** Background in sibling courses: keys of OTHER_COURSE_PAGES in otherCourses.ts. */
  background?: string[]
  /** Planned H3 sections, in page order. They become the headings (mini table of contents and search). */
  sections: Section[]
  figures?: PlannedItem[]
  widgets?: PlannedItem[]
  code?: PlannedItem[]
  inTheWild?: PlannedItem[]
  /** Planned "Check yourself" questions, without answers. */
  checks?: string[]
}

/** The registry fields that come from the skeleton data. */
export function fromSkeleton(s: Skeleton): Pick<RouteEntry, 'title' | 'short' | 'goal' | 'chips' | 'prereqs' | 'related' | 'background' | 'headings'> {
  return {
    title: s.title,
    short: s.short,
    goal: s.question,
    chips: s.chips,
    prereqs: s.buildsOn,
    related: s.related,
    background: s.background,
    headings: heads(...s.sections.map((x) => x.title)),
  }
}
