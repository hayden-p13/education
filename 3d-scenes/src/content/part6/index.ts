import { lazy } from 'react'
import { fromSkeleton } from '../skeleton'
import type { RouteEntry } from '../types'
import { skeletons } from './skeletons'

// Part 6 route table. When a lesson is written: delete its `status` line, replace `headings` if the sections changed,
// and replace the page file. Keep `path` first in each block (scripts/lessonMeta.mjs reads it).
export const entries: RouteEntry[] = [
  {
    path: '/course/16-which-splats-are-the-sofa',
    status: 'skeleton',
    order: 16,
    number: '16',
    part: 6,
    ...fromSkeleton(skeletons.l16),
    Component: lazy(() => import('./pages/M16WhichSplatsAreTheSofa')),
  },
  {
    path: '/course/17-from-request-to-action',
    status: 'skeleton',
    order: 17,
    number: '17',
    part: 6,
    ...fromSkeleton(skeletons.l17),
    Component: lazy(() => import('./pages/M17FromRequestToAction')),
  },
  {
    path: '/course/18-placing-an-object',
    status: 'skeleton',
    order: 18,
    number: '18',
    part: 6,
    ...fromSkeleton(skeletons.l18),
    Component: lazy(() => import('./pages/M18PlacingAnObject')),
  },
  {
    path: '/course/19-making-it-belong',
    status: 'skeleton',
    order: 19,
    number: '19',
    part: 6,
    ...fromSkeleton(skeletons.l19),
    Component: lazy(() => import('./pages/M19MakingItBelong')),
  },
  {
    path: '/course/20-the-chat-loop',
    status: 'skeleton',
    order: 20,
    number: '20',
    part: 6,
    ...fromSkeleton(skeletons.l20),
    Component: lazy(() => import('./pages/M20TheChatLoop')),
  },
]
