// The synthetic bedroom, the three scripted requests, the placing rules and the checks. No drawing here.
import { aabb, box, insideRect, overlaps, supportOf, toWorld, walkPath, type Box, type Rect, type Surface, type Vec2 } from './geometry'

/** Back wall at z = 0, door wall at z = 3.6. */
export const ROOM: Rect = { x0: 0, z0: 0, x1: 4.2, z1: 3.6 }
export const DOOR: Rect = { x0: 2.0, z0: 3.6, x1: 2.9, z1: 3.6 }
const DOOR_STEP: Vec2 = [2.45, 3.25]
const FLOOR: Surface = { name: 'floor', y: 0, area: box(2.1, 0, 1.8, 4.2, 0, 3.6) }
/** Half of a 60 cm walkway. */
export const WALK_RADIUS = 0.3

export type Tint = 'bed' | 'wood' | 'sofa' | 'dark' | 'light' | 'new'
export type Part = Box & { tint: Tint }
/** One thing in the room: the single box the system knows about, and the parts that are drawn. */
export type Item = { id: string; name: string; box: Box; parts: Part[] }

const part = (tint: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Part => ({
  ...box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0),
  tint,
})

const legs = (x0: number, x1: number, z0: number, z1: number, top: number, t = 0.07) =>
  [[x0, z0], [x1 - t, z0], [x0, z1 - t], [x1 - t, z1 - t]].map(([x, z]) => part('wood', x, x + t, 0, top, z, z + t))

export const BED: Item = {
  id: 'bed',
  name: 'bed',
  box: box(2.1, 0, 1.0, 1.4, 0.55, 2.0),
  parts: [
    ...legs(1.4, 2.8, 0.08, 2.0, 0.22),
    part('wood', 1.4, 2.8, 0.22, 0.32, 0.08, 2.0),
    part('bed', 1.42, 2.78, 0.32, 0.52, 0.08, 1.98),
    part('wood', 1.4, 2.8, 0, 0.95, 0, 0.08),
    part('light', 1.52, 2.05, 0.52, 0.62, 0.15, 0.55),
    part('light', 2.15, 2.68, 0.52, 0.62, 0.15, 0.55),
  ],
}

export const DESK: Item = {
  id: 'desk',
  name: 'desk',
  box: box(3.9, 0, 2.1, 0.6, 0.75, 1.2),
  parts: [...legs(3.6, 4.2, 1.5, 2.7, 0.71), part('wood', 3.6, 4.2, 0.71, 0.75, 1.5, 2.7)],
}

export const MONITOR: Item = {
  id: 'monitor',
  name: 'monitor',
  box: box(4.06, 0.75, 2.3, 0.12, 0.4, 0.4),
  parts: [part('dark', 4.04, 4.1, 0.75, 0.87, 2.27, 2.33), part('dark', 4.0, 4.04, 0.84, 1.15, 2.1, 2.5)],
}

export const LAMP: Item = {
  id: 'lamp',
  name: 'lamp',
  box: box(4.09, 0.75, 2.6, 0.16, 0.42, 0.16),
  parts: [part('dark', 4.07, 4.11, 0.75, 1.03, 2.58, 2.62), part('light', 4.01, 4.17, 1.03, 1.17, 2.52, 2.68)],
}

export const SOFA_HOME: Vec2 = [0.36, 2.4]

export function sofa([x, z]: Vec2 = SOFA_HOME): Item {
  const x0 = x - 0.36
  const z0 = z - 0.7
  return {
    id: 'sofa',
    name: 'sofa',
    box: box(x, 0, z, 0.72, 0.8, 1.4),
    parts: [
      part('sofa', x0 + 0.18, x0 + 0.72, 0, 0.42, z0 + 0.14, z0 + 1.26),
      part('sofa', x0, x0 + 0.18, 0, 0.8, z0 + 0.14, z0 + 1.26),
      part('sofa', x0, x0 + 0.72, 0, 0.62, z0, z0 + 0.14),
      part('sofa', x0, x0 + 0.72, 0, 0.62, z0 + 1.26, z0 + 1.4),
    ],
  }
}

export type RequestId = 'rug' | 'shelf' | 'throw'
export type Action = { object: string; relation: 'under' | 'on'; target: 'bed' | 'desk' | 'sofa' }

export const REQUESTS: Record<RequestId, { text: string; action: Action; name: string; size: [number, number, number] }> = {
  // size: metres along x, y (height), z, from a made-up catalog
  rug: { text: 'Add a carpet under the bed', name: 'carpet', size: [2.2, 0.012, 1.6], action: { object: 'carpet', relation: 'under', target: 'bed' } },
  shelf: { text: 'Put a shelf on the desk', name: 'shelf', size: [0.22, 0.45, 0.5], action: { object: 'desk_shelf', relation: 'on', target: 'desk' } },
  throw: { text: 'Put a blanket on the sofa', name: 'blanket', size: [0.72, 0.012, 0.7], action: { object: 'throw_blanket', relation: 'on', target: 'sofa' } },
}

/** The new object as drawn: one slab, or a small three-level shelf. */
export function newItem(id: RequestId, b: Box): Item {
  const at = (y0: number, y1: number, u = 0, v = 0, w = b.w, d = b.d): Part => {
    const [x, z] = toWorld(b, [u, v])
    return { ...box(x, b.y + y0, z, w, y1 - y0, d, b.yaw), tint: 'new' }
  }
  const t = b.h * 0.07
  const side = b.d * 0.05
  const parts =
    id === 'shelf'
      ? [
          at(0, t),
          at(t, b.h / 2 - t / 2, 0, -(b.d - side) / 2, b.w, side),
          at(t, b.h / 2 - t / 2, 0, (b.d - side) / 2, b.w, side),
          at(b.h / 2 - t / 2, b.h / 2 + t / 2),
          at(b.h / 2 + t / 2, b.h - t, 0, -(b.d - side) / 2, b.w, side),
          at(b.h / 2 + t / 2, b.h - t, 0, (b.d - side) / 2, b.w, side),
          at(b.h - t, b.h),
        ]
      : [at(0, b.h)]
  return { id, name: REQUESTS[id].name, box: b, parts }
}

export type World = { sofa: Item; kept: Item[] }
export const furniture = (w: World): Item[] => [BED, DESK, MONITOR, LAMP, w.sofa]

/** The surface each request is meant to rest on. */
export function surfaceFor(id: RequestId, w: World): Surface {
  if (id === 'rug') return FLOOR
  const t = id === 'shelf' ? DESK : w.sofa
  return { name: id === 'shelf' ? 'desk top' : "top of the sofa's box", y: t.box.h, area: t.box }
}

const allSurfaces = (w: World): Surface[] => (['rug', 'shelf', 'throw'] as const).map((id) => surfaceFor(id, w))

export type Placement = { box: Box; found: boolean; why: { label: string; value: string }[] }

const m = (v: number) => `${v.toFixed(2)} m`

/** Relation to coordinates. `scale` is what the system thinks the room measures, divided by what it really measures:
 *  at 0.8 it draws every catalog size 1/0.8 times too big. */
export function place(id: RequestId, w: World, scale = 1): Placement {
  // Flat things keep their thickness.
  const [sx, sy, sz] = REQUESTS[id].size.map((v, i) => (i === 1 && id !== 'shelf' ? v : v / scale))
  const size = { label: 'size', value: `${m(sx)} × ${m(sz)} (catalog ${m(REQUESTS[id].size[0])} × ${m(REQUESTS[id].size[2])})` }
  if (id === 'rug') {
    const foot = aabb(BED.box).z1
    const past = 0.5 / scale
    const z = foot + past - sz / 2
    return {
      box: box(BED.box.x, 0, z, sx, sy, sz),
      found: true,
      why: [size, { label: 'x', value: `${m(BED.box.x)}: middle of the bed` }, { label: 'y', value: '0: height, on the floor' }, { label: 'z', value: `${m(z)}: sticks out ${m(past)} past the foot` }],
    }
  }
  if (id === 'throw') {
    const s = w.sofa.box
    const end = aabb(s).z0
    const z = end + sz / 2
    return {
      box: box(s.x, s.h, z, sx, sy, sz),
      found: true,
      why: [size, { label: 'x', value: `${m(s.x)}: middle of the sofa` }, { label: 'y', value: `${m(s.h)}: height, top of the sofa's box` }, { label: 'z', value: `${m(z)}: flush with one end` }],
    }
  }
  // Shelf: try spots on the desk top, back edge first, then from one end. Keep the screen's view free.
  const top = surfaceFor('shelf', w)
  const desk = aabb(DESK.box)
  const screen = aabb(MONITOR.box)
  const view = box((desk.x0 + screen.x0) / 2, top.y, MONITOR.box.z, screen.x0 - desk.x0, 0.45, MONITOR.box.d)
  const blocked = [MONITOR.box, LAMP.box, view]
  const why = (x: number, z: number) => [
    size,
    { label: 'x', value: `${m(x)}: against the back edge of the desk` },
    { label: 'y', value: `${m(top.y)}: height, on the desk top` },
    { label: 'z', value: `${m(z)}: beside the monitor, screen kept clear` },
  ]
  for (let i = 0; i <= 60; i++) {
    const x = desk.x1 - sx / 2 - i * 0.01
    if (x - sx / 2 < desk.x0 - 1e-9) break
    for (let j = 0; j <= 120; j++) {
      const z = desk.z0 + sz / 2 + j * 0.01
      if (z + sz / 2 > desk.z1 + 1e-9) break
      const b = box(x, top.y, z, sx, sy, sz)
      if (!blocked.some((o) => overlaps(b, o))) return { box: b, found: true, why: why(x, z) }
    }
  }
  const x = desk.x1 - sx / 2
  const z = desk.z0 + sz / 2
  return { box: box(x, top.y, z, sx, sy, sz), found: false, why: [size, { label: 'spot', value: 'no free spot this big on the desk' }] }
}

export type CheckId = 'supported' | 'fits' | 'collides' | 'walkway'
export type Check = { id: CheckId; label: string; pass: boolean; detail: string }
export type Walk = { to: string; goal: Vec2; path: Vec2[] | null }

const FLAT = 0.02

export function walks(items: Item[], sofaItem: Item): Walk[] {
  // Thin soft things (carpet, blanket) do not stop anyone.
  const solid = items.map((i) => i.box).filter((b) => b.h > FLAT)
  const s = aabb(sofaItem.box)
  const goals: [string, Vec2][] = [
    ['desk', [3.22, 2.1]],
    ['bed', [1.08, 1.0]],
    ['sofa', [s.x1 + 0.35, (s.z0 + s.z1) / 2]],
  ]
  return goals.map(([to, goal]) => ({ to, goal, path: walkPath(DOOR_STEP, goal, solid, ROOM, WALK_RADIUS) }))
}

/** Run the four checks on `item`. `target` is the surface it is meant to lie within (none for furniture). */
export function runChecks(item: Item, w: World, target?: Surface): Check[] {
  const others = [...furniture(w), ...w.kept].filter((o) => o.id !== item.id)
  const b = item.box
  const surfaces = [FLOOR, ...allSurfaces(w).filter((s) => s.y > 0 && s.area !== b)]
  const on = supportOf(b, target ? [target] : surfaces)
  const area: Rect = target && target.y > 0 ? aabb(target.area) : ROOM
  const inside = insideRect(b, area)
  // A thin thing lying on the floor can have furniture standing on it.
  const carpetLike = (q: Box) => q.h <= FLAT && q.y <= 0.01
  const hits = others.filter((o) => !carpetLike(b) && !carpetLike(o.box) && overlaps(b, o.box)).map((o) => o.name)
  const blocked = walks([...others, item], w.sofa).filter((x) => !x.path).map((x) => x.to)
  return [
    {
      id: 'supported',
      label: 'Supported?',
      pass: !!on,
      detail: on ? `rests on the ${on.name}` : `nothing holds it: bottom at ${m(b.y)}`,
    },
    {
      id: 'fits',
      label: 'Fits?',
      pass: inside,
      detail: inside ? (target && target.y > 0 ? `inside the ${target.name}` : 'inside the walls') : target && target.y > 0 ? `sticks out past the ${target.name}` : 'goes through a wall',
    },
    { id: 'collides', label: 'Collides?', pass: hits.length === 0, detail: hits.length ? `runs into the ${hits.join(' and the ')}` : 'hits nothing' },
    {
      id: 'walkway',
      label: 'Walkway clear?',
      pass: blocked.length === 0,
      detail: blocked.length ? `no 60 cm path from the door to the ${blocked.join(' or the ')}` : '60 cm path from the door to desk, bed and sofa',
    },
  ]
}

export type Guess = { box: Box; says: string }

/** "The chatbot guesses the numbers": written by hand to look like plausible model mistakes. Not from any model. */
export const GUESSES: Record<RequestId, Guess[]> = {
  rug: [
    { box: box(2.1, 0.15, 1.7, 2.2, 0.012, 1.6), says: 'floating 15 cm up' },
    { box: box(3.45, 0, 1.6, 2.2, 0.012, 1.6), says: 'through the wall' },
  ],
  shelf: [
    { box: box(4.05, 0.75, 2.25, 0.22, 0.45, 0.5), says: 'inside the monitor' },
    { box: box(3.66, 0.75, 1.75, 0.22, 0.45, 0.5), says: 'hanging over the desk edge' },
  ],
  throw: [
    { box: box(0.36, 0.5, 2.05, 0.72, 0.012, 0.7), says: 'sunk inside the sofa' },
    { box: box(0.6, 0.8, 2.05, 0.72, 0.012, 0.7), says: 'sliding off the front' },
  ],
}
