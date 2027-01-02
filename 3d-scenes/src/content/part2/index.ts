import { lazy } from 'react'
import { fromSkeleton } from '../skeleton'
import type { RouteEntry } from '../types'
import { skeletons } from './skeletons'

// Part 2 route table. When a lesson is written: delete its `status` line, replace `headings` if the sections changed,
// and replace the page file. Keep `path` first in each block (scripts/lessonMeta.mjs reads it).
export const entries: RouteEntry[] = [
  {
    path: '/course/04-filming-and-picking-frames',
    status: 'skeleton',
    order: 4,
    number: '04',
    part: 2,
    ...fromSkeleton(skeletons.l04),
    Component: lazy(() => import('./pages/M04FilmingAndPickingFrames')),
  },
  {
    path: '/course/05-finding-the-cameras',
    status: 'skeleton',
    order: 5,
    number: '05',
    part: 2,
    ...fromSkeleton(skeletons.l05),
    Component: lazy(() => import('./pages/M05FindingTheCameras')),
  },
  {
    path: '/course/06-building-a-surface',
    status: 'skeleton',
    order: 6,
    number: '06',
    part: 2,
    ...fromSkeleton(skeletons.l06),
    Component: lazy(() => import('./pages/M06BuildingASurface')),
  },
]
