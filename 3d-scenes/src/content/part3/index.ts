import { lazy } from 'react'
import { fromSkeleton } from '../skeleton'
import type { RouteEntry } from '../types'
import { skeletons } from './skeletons'

// Part 3 route table. When a lesson is written: delete its `status` line, replace `headings` if the sections changed,
// and replace the page file. Keep `path` first in each block (scripts/lessonMeta.mjs reads it).
export const entries: RouteEntry[] = [
  {
    path: '/course/07-nerf',
    status: 'skeleton',
    order: 7,
    number: '07',
    part: 3,
    ...fromSkeleton(skeletons.l07),
    Component: lazy(() => import('./pages/M07Nerf')),
  },
  {
    path: '/course/08-grids-and-neural-surfaces',
    status: 'skeleton',
    order: 8,
    number: '08',
    part: 3,
    ...fromSkeleton(skeletons.l08),
    Component: lazy(() => import('./pages/M08GridsAndNeuralSurfaces')),
  },
]
