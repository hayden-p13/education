import { lazy } from 'react'
import { fromSkeleton } from '../skeleton'
import type { RouteEntry } from '../types'
import { skeletons } from './skeletons'

// Part 1 route table. When a lesson is written: delete its `status` line, replace `headings` if the sections changed,
// and replace the page file. Keep `path` first in each block (scripts/lessonMeta.mjs reads it).
export const entries: RouteEntry[] = [
  {
    path: '/course/01-from-video-to-room',
    status: 'skeleton',
    order: 1,
    number: '01',
    part: 1,
    ...fromSkeleton(skeletons.l01),
    Component: lazy(() => import('./pages/M01FromVideoToRoom')),
  },
  {
    path: '/course/02-five-ways-to-store-a-scene',
    status: 'skeleton',
    order: 2,
    number: '02',
    part: 1,
    ...fromSkeleton(skeletons.l02),
    Component: lazy(() => import('./pages/M02FiveWaysToStoreAScene')),
  },
  {
    path: '/course/03-coordinates-and-scale',
    status: 'skeleton',
    order: 3,
    number: '03',
    part: 1,
    ...fromSkeleton(skeletons.l03),
    Component: lazy(() => import('./pages/M03CoordinatesAndScale')),
  },
]
