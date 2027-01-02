import { lazy } from 'react'
import { fromSkeleton } from '../skeleton'
import type { RouteEntry } from '../types'
import { skeletons } from './skeletons'

// Part 4 route table. When a lesson is written: delete its `status` line, replace `headings` if the sections changed,
// and replace the page file. Keep `path` first in each block (scripts/lessonMeta.mjs reads it).
export const entries: RouteEntry[] = [
  {
    path: '/course/09-one-splat',
    status: 'skeleton',
    order: 9,
    number: '09',
    part: 4,
    ...fromSkeleton(skeletons.l09),
    Component: lazy(() => import('./pages/M09OneSplat')),
  },
  {
    path: '/course/10-drawing-millions',
    status: 'skeleton',
    order: 10,
    number: '10',
    part: 4,
    ...fromSkeleton(skeletons.l10),
    Component: lazy(() => import('./pages/M10DrawingMillions')),
  },
  {
    path: '/course/11-training-splats',
    status: 'skeleton',
    order: 11,
    number: '11',
    part: 4,
    ...fromSkeleton(skeletons.l11),
    Component: lazy(() => import('./pages/M11TrainingSplats')),
  },
  {
    path: '/course/12-fixing-the-weak-spots',
    status: 'skeleton',
    order: 12,
    number: '12',
    part: 4,
    ...fromSkeleton(skeletons.l12),
    Component: lazy(() => import('./pages/M12FixingTheWeakSpots')),
  },
]
