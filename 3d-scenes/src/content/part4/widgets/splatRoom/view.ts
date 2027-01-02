// Projecting a whole scene on the CPU: used for picking, for the one-pixel readout and by the checks.
import { CUTOFF, alphaAt, covariance, orbitCamera, projectPoint, quatToMat, screenCovariance, sortBackToFront, toCamera, type Camera, type Layer, type Mat3, type Orbit, type Sym2, type Vec3 } from './math'
import { type Splat } from './scene'

/** Pixel² added to every screen covariance. The 3DGS reference rasterizer adds 0.3; we add more so a shrunk splat stays a visible dot. */
export const BLUR = 0.8
/** Splats closer than this to the camera plane are not drawn. */
export const NEAR = 0.2

export const TARGET: Vec3 = [-0.15, 0.72, -0.4]
export type View = { yaw: number; pitch: number; dist: number }
export const HOME: View = { yaw: 38, pitch: 23, dist: 5.4 }
export const LIMITS = { yaw: [3, 87], pitch: [4, 62], dist: [2.4, 7.5] } as const
const clampTo = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v))
export const clampView = (v: View): View => ({ yaw: clampTo(v.yaw, LIMITS.yaw), pitch: clampTo(v.pitch, LIMITS.pitch), dist: clampTo(v.dist, LIMITS.dist) })

/**
 * The two views "Jump to a far view" uses: sort for a low view from one side, then look from high on the other.
 * Of the pairs tried, this one makes the mistake easiest to see: the wall and floor paint through the sofa and table.
 */
export const BAD_CASE: { from: View; to: View } = { from: { yaw: 87, pitch: 4, dist: 5.4 }, to: { yaw: 3, pitch: 62, dist: 5.4 } }

const rad = Math.PI / 180
export const orbit = (v: View): Orbit => ({ yaw: v.yaw * rad, pitch: v.pitch * rad, dist: v.dist, target: TARGET })

/** Camera for a canvas of the given size: the room fills it at the home distance. */
export function cameraFor(v: View, width: number, height: number): Camera {
  return orbitCamera(orbit(v), Math.min(width * 1.2, height * 1.52), width, height)
}

export type Scene = { splats: Splat[]; covs: Mat3[] }
export const prepare = (splats: Splat[]): Scene => ({ splats, covs: splats.map((s) => covariance(s.scale, s.rotation)) })

export function depths(scene: Scene, cam: Camera, out = new Float32Array(scene.splats.length)): Float32Array {
  const [, , , , , , a, b, c] = cam.W
  for (let i = 0; i < out.length; i++) {
    const p = scene.splats[i].center
    out[i] = a * (p[0] - cam.eye[0]) + b * (p[1] - cam.eye[1]) + c * (p[2] - cam.eye[2])
  }
  return out
}

export const drawOrder = (scene: Scene, cam: Camera): Uint32Array => sortBackToFront(depths(scene, cam))

export type Footprint = { u: number; v: number; z: number; S: Sym2 }
/** A splat on screen at the given size factor, or undefined if behind the near plane. */
export function footprint(scene: Scene, cam: Camera, i: number, size = 1): Footprint | undefined {
  const s = scene.splats[i]
  const pc = toCamera(cam, s.center)
  if (pc[2] < NEAR) return undefined
  const [u, v] = projectPoint(cam, pc)
  const cov = scene.covs[i].map((x) => x * size * size) as Mat3
  return { u, v, z: pc[2], S: screenCovariance(cam, s.center, cov, BLUR) }
}

export type PixelLayer = Layer & { index: number; depth: number }
/** Every splat that touches the pixel, in the given draw order (first drawn first). */
export function layersAt(scene: Scene, cam: Camera, order: ArrayLike<number>, px: number, py: number, size = 1): PixelLayer[] {
  const out: PixelLayer[] = []
  for (let k = 0; k < order.length; k++) {
    const i = order[k]
    const s = scene.splats[i]
    // Cheap reject before the full covariance: no splat reaches farther than this.
    const pc = toCamera(cam, s.center)
    if (pc[2] < NEAR) continue
    const [u, v] = projectPoint(cam, pc)
    const reach = CUTOFF * ((2 * cam.fx * Math.max(s.scale[0], s.scale[1], s.scale[2]) * size) / pc[2] + 1)
    if (Math.abs(px - u) > reach || Math.abs(py - v) > reach) continue
    const f = footprint(scene, cam, i, size)!
    const alpha = alphaAt(s.opacity, f.S, px - f.u, py - f.v)
    if (alpha > 0) out.push({ index: i, depth: f.z, color: s.color, alpha })
  }
  return out
}

/**
 * The splat a tap means: the one that contributes most to that pixel. If the pixel is nearly empty (tiny splats),
 * the nearest center within `slack` pixels, preferring the front.
 */
export function pick(scene: Scene, cam: Camera, px: number, py: number, size = 1, slack = 14): number | undefined {
  const order = drawOrder(scene, cam)
  const front = layersAt(scene, cam, order, px, py, size).reverse()
  let T = 1
  let best: number | undefined
  let most = 0.04
  for (const l of front) {
    const w = T * l.alpha
    if (w > most) [most, best] = [w, l.index]
    T *= 1 - l.alpha
  }
  if (best !== undefined) return best
  let score = Infinity
  for (let i = 0; i < scene.splats.length; i++) {
    const pc = toCamera(cam, scene.splats[i].center)
    if (pc[2] < NEAR) continue
    const [u, v] = projectPoint(cam, pc)
    const d = Math.hypot(u - px, v - py)
    if (d <= slack && d + pc[2] < score) [score, best] = [d + pc[2], i]
  }
  return best
}

export const rgb = (c: Vec3) => `rgb(${c.map((x) => Math.round(255 * x)).join(' ')})`

/** The splat's three axes on screen, each from -k to +k standard deviations. */
export function axisLines(scene: Scene, cam: Camera, i: number, size: number, k = 2) {
  const s = scene.splats[i]
  const R = quatToMat(s.rotation)
  return [0, 1, 2].map((a) =>
    [-k, k].map((sign) => {
      const len = sign * s.scale[a] * size
      const p: Vec3 = [s.center[0] + R[a] * len, s.center[1] + R[3 + a] * len, s.center[2] + R[6 + a] * len]
      return projectPoint(cam, toCamera(cam, p))
    }),
  )
}
