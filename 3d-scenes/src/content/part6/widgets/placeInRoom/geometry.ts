// Plain geometry for placing boxes in a room, in the course's world frame (docs/CONVENTIONS.md): metres, right-handed,
// y up, floor at y = 0. Seen from the door, x points right and z points out of the back wall towards you.
// Nothing here draws anything.

/** A point on the floor plane: [x, z]. */
export type Vec2 = [number, number]

/** A box turned about the vertical (y) axis. (x, z) is the centre of its footprint, y its bottom.
 *  w, h, d are its sizes along its own x, y and z axes. yaw is the rotation about +y in radians,
 *  counter-clockwise seen from above. */
export type Box = { x: number; y: number; z: number; w: number; h: number; d: number; yaw: number }

export type Rect = { x0: number; z0: number; x1: number; z1: number }

/** 1 mm: touching is not overlapping. */
export const EPS = 0.001
/** A support counts if the bottom is within 1 cm of it. */
export const SUPPORT_TOL = 0.01

export const box = (x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0): Box => ({ x, y, z, w, h, d, yaw })

/** A point in the box's own frame (origin at the footprint centre) to room coordinates: rotate, then shift. */
export function toWorld(b: Box, [u, v]: Vec2): Vec2 {
  const c = Math.cos(b.yaw)
  const s = Math.sin(b.yaw)
  return [b.x + c * u + s * v, b.z - s * u + c * v]
}

/** The inverse of toWorld: shift back, then rotate back. */
export function toLocal(b: Box, [px, pz]: Vec2): Vec2 {
  const c = Math.cos(b.yaw)
  const s = Math.sin(b.yaw)
  const dx = px - b.x
  const dz = pz - b.z
  return [c * dx - s * dz, s * dx + c * dz]
}

export const footprint = (b: Box): Vec2[] =>
  ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Vec2[]).map(([i, j]) => toWorld(b, [(i * b.w) / 2, (j * b.d) / 2]))

export function aabb(b: Box): Rect {
  const p = footprint(b)
  const xs = p.map((q) => q[0])
  const zs = p.map((q) => q[1])
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
}

const span = (pts: Vec2[], [ax, az]: Vec2): [number, number] => {
  const t = pts.map(([x, z]) => x * ax + z * az)
  return [Math.min(...t), Math.max(...t)]
}

/** Oriented box overlap. Heights must overlap, and no side direction of either footprint may separate them
 *  (the separating axis test). */
export function overlaps(a: Box, b: Box): boolean {
  if (Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) <= EPS) return false
  const pa = footprint(a)
  const pb = footprint(b)
  const axes: Vec2[] = [a, b].flatMap((q) => [
    [Math.cos(q.yaw), -Math.sin(q.yaw)] as Vec2,
    [Math.sin(q.yaw), Math.cos(q.yaw)] as Vec2,
  ])
  return axes.every((axis) => {
    const [a0, a1] = span(pa, axis)
    const [b0, b1] = span(pb, axis)
    return Math.min(a1, b1) - Math.max(a0, b0) > EPS
  })
}

/** Containment: every footprint corner lies inside the rectangle. */
export const insideRect = (b: Box, r: Rect): boolean =>
  footprint(b).every(([x, z]) => x >= r.x0 - EPS && x <= r.x1 + EPS && z >= r.z0 - EPS && z <= r.z1 + EPS)

/** A flat top that things can rest on. */
export type Surface = { name: string; y: number; area: Box }

/** Support: the bottom is at a surface's height and the box's centre is over that surface. */
export function supportOf(b: Box, surfaces: Surface[]): Surface | undefined {
  return surfaces.find((s) => {
    const [u, v] = toLocal(s.area, [b.x, b.z])
    return Math.abs(b.y - s.y) <= SUPPORT_TOL && Math.abs(u) <= s.area.w / 2 + EPS && Math.abs(v) <= s.area.d / 2 + EPS
  })
}

/** Distance on the floor from a point to a box's footprint (0 inside it). */
export function distanceTo(b: Box, p: Vec2): number {
  const [u, v] = toLocal(b, p)
  return Math.hypot(Math.max(Math.abs(u) - b.w / 2, 0), Math.max(Math.abs(v) - b.d / 2, 0))
}

export const CELL = 0.05

/** Can a round walker of the given radius get from `from` to `to`? Breadth-first search on a 5 cm grid.
 *  Returns the path, or null if there is none. */
export function walkPath(from: Vec2, to: Vec2, obstacles: Box[], room: Rect, radius: number): Vec2[] | null {
  const nx = Math.round((room.x1 - room.x0) / CELL)
  const nz = Math.round((room.z1 - room.z0) / CELL)
  const centre = (i: number, j: number): Vec2 => [room.x0 + (i + 0.5) * CELL, room.z0 + (j + 0.5) * CELL]
  const cellOf = ([x, z]: Vec2) => {
    const i = Math.min(nx - 1, Math.max(0, Math.floor((x - room.x0) / CELL)))
    const j = Math.min(nz - 1, Math.max(0, Math.floor((z - room.z0) / CELL)))
    return j * nx + i
  }
  const free = (i: number, j: number) => {
    const p = centre(i, j)
    if (p[0] - room.x0 < radius || room.x1 - p[0] < radius || p[1] - room.z0 < radius || room.z1 - p[1] < radius) return false
    return obstacles.every((o) => distanceTo(o, p) >= radius)
  }
  const start = cellOf(from)
  const goal = cellOf(to)
  if (!free(start % nx, Math.floor(start / nx)) || !free(goal % nx, Math.floor(goal / nx))) return null
  const prev = new Int32Array(nx * nz).fill(-1)
  prev[start] = start
  const queue = [start]
  for (let head = 0; head < queue.length; head++) {
    const c = queue[head]
    if (c === goal) {
      const path: Vec2[] = []
      for (let k = goal; ; k = prev[k]) {
        path.push(centre(k % nx, Math.floor(k / nx)))
        if (k === start) return path.reverse()
      }
    }
    const i = c % nx
    const j = Math.floor(c / nx)
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (a < 0 || b < 0 || a >= nx || b >= nz) continue
      const n = b * nx + a
      if (prev[n] >= 0 || !free(a, b)) continue
      prev[n] = c
      queue.push(n)
    }
  }
  return null
}

/** Air under a point of a flat bottom at height y: y minus the highest part below the point (floor = 0). */
export const airUnder = (y: number, p: Vec2, parts: Box[]): number =>
  Math.round((y - Math.max(0, ...parts.filter((q) => q.y < y && distanceTo(q, p) === 0).map((q) => q.y + q.h))) * 1000) / 1000

export type GapSpan = { from: number; to: number; gap: number }

/** Air under a flat sheet along the line x = cutX: at each z, the sheet's bottom minus the highest part below it. */
export function gapProfile(sheet: Box, parts: Box[], cutX: number, step = 0.01): GapSpan[] {
  const { z0, z1 } = aabb(sheet)
  const out: GapSpan[] = []
  for (let z = z0; z < z1 - step / 2; z += step) {
    const gap = airUnder(sheet.y, [cutX, z + step / 2], parts)
    const last = out[out.length - 1]
    if (last && last.gap === gap) last.to = z + step
    else out.push({ from: z, to: z + step, gap })
  }
  return out
}
