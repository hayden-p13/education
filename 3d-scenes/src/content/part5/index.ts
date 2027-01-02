import { lazy } from 'react'
import { fromSkeleton } from '../skeleton'
import type { RouteEntry } from '../types'
import { skeletons } from './skeletons'

// Part 5 route table. When a lesson is written: delete its `status` line, replace `headings` if the sections changed,
// and replace the page file. Keep `path` first in each block (scripts/lessonMeta.mjs reads it).
export const entries: RouteEntry[] = [
  {
    path: '/course/13-formats-and-tools',
    status: 'skeleton',
    order: 13,
    number: '13',
    part: 5,
    ...fromSkeleton(skeletons.l13),
    Component: lazy(() => import('./pages/M13FormatsAndTools')),
  },
  {
    path: '/course/14-memory-and-speed',
    status: 'skeleton',
    order: 14,
    number: '14',
    part: 5,
    ...fromSkeleton(skeletons.l14),
    Component: lazy(() => import('./pages/M14MemoryAndSpeed')),
  },
  {
    path: '/course/15-is-it-any-good',
    status: 'skeleton',
    order: 15,
    number: '15',
    part: 5,
    ...fromSkeleton(skeletons.l15),
    Component: lazy(() => import('./pages/M15IsItAnyGood')),
  },
]
