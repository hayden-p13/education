// The angled view: an orthographic camera that circles the room, and the order to paint boxes in.
import { aabb, EPS, type Box } from './geometry'

export type View = { az: number; el: number }
export const CENTRE = { x: 2.1, z: 1.8 }

/** Room point to screen (u right, v down), in metres. az turns the camera to the right, el tilts it down.
 *  At az = 0 the camera is on the +z side, looking at the back wall. */
export function project({ az, el }: View, x: number, y: number, z: number): [number, number] {
  const dx = x - CENTRE.x
  const dz = z - CENTRE.z
  const u = Math.cos(az) * dx - Math.sin(az) * dz
  const away = -Math.sin(az) * dx - Math.cos(az) * dz
  return [u, -(away * Math.sin(el) + y * Math.cos(el))]
}

/** Horizontal direction [x, z] from the room towards the camera. */
export const toCamera = ({ az }: View): [number, number] => [Math.sin(az), Math.cos(az)]

const extent = (b: Box) => {
  const r = aabb(b)
  return [[r.x0, r.x1], [b.y, b.y + b.h], [r.z0, r.z1]]
}

/** Back-to-front order. If a flat plane separates two boxes, the one on the camera's side of it is painted later. */
export function paintOrder<T extends Box>(boxes: T[], view: View): T[] {
  const [cx, cz] = toCamera(view)
  const cam = [cx, 1, cz] // x, y, z; the camera is always above
  const ext = boxes.map(extent)
  const depth = ext.map((e) => e.reduce((s, [a, b], k) => s + ((a + b) / 2) * cam[k], 0))
  const before = (i: number, j: number): boolean => {
    for (const k of [1, 0, 2]) {
      if (Math.abs(cam[k]) < 1e-6) continue
      if (ext[i][k][1] <= ext[j][k][0] + EPS) return cam[k] > 0
      if (ext[j][k][1] <= ext[i][k][0] + EPS) return cam[k] < 0
    }
    return depth[i] < depth[j]
  }
  const left = boxes.map((_, i) => i)
  const out: T[] = []
  while (left.length) {
    // The first box that nothing else must precede; on a cycle, the farthest.
    let pick = left.find((i) => left.every((j) => i === j || !before(j, i)))
    pick ??= left.reduce((a, b) => (depth[b] < depth[a] ? b : a))
    out.push(boxes[pick])
    left.splice(left.indexOf(pick), 1)
  }
  return out
}
