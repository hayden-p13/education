// A synthetic living-room corner made of 3D Gaussians, generated with a fixed seed. Nothing here is reconstructed
// from images. World: y up, floor at y = 0, back wall at z = -1.8, left wall at x = -1.8. Units are meters.
import { rng } from '../../../../components/random'
import { cross, dot, matToQuat, normalize, type Mat3, type Quat, type Vec3 } from './math'

export type Splat = {
  center: Vec3
  /** Standard deviations along the splat's own axes, meters. */
  scale: Vec3
  rotation: Quat
  opacity: number
  /** RGB in 0..1. */
  color: Vec3
  part: string
}

export const HALF = 1.8
export const TALL = 2.4

type RGB = [number, number, number]
const hex = (h: string): RGB => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB

// Baked light: one soft key from the front right and above, and a warm glow around the lamp.
const KEY_DIR = normalize([0.35, 0.8, 0.5])
export const LAMP: Vec3 = [-1.38, 1.42, -1.38]

export function buildRoom(seed = 7): Splat[] {
  const r = rng(seed)
  const between = (a: number, b: number) => a + (b - a) * r()
  const out: Splat[] = []

  function light(c: RGB, p: Vec3, n: Vec3, jitter: number): Vec3 {
    const diffuse = 0.7 + 0.34 * Math.max(0, dot(n, KEY_DIR))
    const d2 = (p[0] - LAMP[0]) ** 2 + (p[1] - LAMP[1]) ** 2 + (p[2] - LAMP[2]) ** 2
    const warm = 0.3 * Math.exp(-d2 / 0.9)
    const j = 1 + between(-jitter, jitter)
    return [c[0] * diffuse * j + warm, c[1] * diffuse * j + warm * 0.72, c[2] * diffuse * j + warm * 0.35].map((v) => Math.min(1, Math.max(0, v))) as Vec3
  }

  // Contact shadows: darken what lies flat under the sofa and the table.
  function shade(p: Vec3): number {
    const soft = (x0: number, x1: number, z0: number, z1: number, k: number) => {
      const dx = Math.max(x0 - p[0], 0, p[0] - x1)
      const dz = Math.max(z0 - p[2], 0, p[2] - z1)
      return 1 - k * Math.exp(-(dx * dx + dz * dz) / 0.012)
    }
    if (p[1] > 0.03) return 1
    return soft(-0.8, 1.35, -1.75, -0.95, 0.45) * soft(-0.2, 0.75, -0.25, 0.25, 0.3)
  }

  /** One flat splat lying in the plane of unit directions u and v. */
  function flat(p: Vec3, u: Vec3, v: Vec3, su: number, sv: number, c: Vec3, part: string, opacity: number, spin = 0) {
    const a = between(-spin, spin)
    const u2 = u.map((x, i) => x * Math.cos(a) + v[i] * Math.sin(a)) as Vec3
    const n = normalize(cross(u, v))
    const v2 = cross(n, u2)
    const R: Mat3 = [u2[0], v2[0], n[0], u2[1], v2[1], n[1], u2[2], v2[2], n[2]]
    out.push({ center: p, scale: [su, sv, Math.min(su, sv) * 0.18], rotation: matToQuat(R), opacity, color: c, part })
  }

  type SheetOpts = { jitter?: number; stretch?: number; spin?: number; skip?: (s: number, t: number) => boolean; opacity?: number }
  /** A rectangle origin + s·U + t·V covered with a jittered grid of flat splats, about h apart. Normal is U x V. */
  function sheet(part: string, origin: Vec3, U: Vec3, V: Vec3, h: number, color: (s: number, t: number) => RGB, o: SheetOpts = {}) {
    const lu = Math.hypot(...U)
    const lv = Math.hypot(...V)
    const u = normalize(U)
    const v = normalize(V)
    const n = normalize(cross(u, v))
    const stretch = o.stretch ?? 1
    const nu = Math.max(1, Math.round(lu / (h * stretch)))
    const nv = Math.max(1, Math.round(lv / h))
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const s = (i + 0.5 + between(-0.25, 0.25)) / nu
        const t = (j + 0.5 + between(-0.25, 0.25)) / nv
        if (o.skip?.(s, t)) continue
        const p = [0, 1, 2].map((k) => origin[k] + s * U[k] + t * V[k]) as Vec3
        const shadow = shade(p)
        const c = light(color(s, t), p, n, o.jitter ?? 0.05).map((x) => x * shadow) as Vec3
        const grow = Math.exp(between(-0.2, 0.25))
        flat(p, u, v, (lu / nu) * 0.58 * grow, ((lv / nv) * 0.6) / grow, c, part, o.opacity ?? between(0.88, 0.99), o.spin ?? 0.25)
      }
  }

  /** The visible faces of an axis-aligned box (no bottom). */
  function box(part: string, min: Vec3, max: Vec3, h: number, c: RGB, jitter = 0.05) {
    const [x0, y0, z0] = min
    const [x1, y1, z1] = max
    const col = () => c
    const o = { jitter }
    sheet(part, [x0, y1, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], h, col, o) // top
    sheet(part, [x0, y0, z1], [x1 - x0, 0, 0], [0, y1 - y0, 0], h, col, o) // front
    sheet(part, [x1, y0, z1], [0, 0, z0 - z1], [0, y1 - y0, 0], h, col, o) // right
    sheet(part, [x0, y0, z0], [0, 0, z1 - z0], [0, y1 - y0, 0], h, col, o) // left
    sheet(part, [x1, y0, z0], [x0 - x1, 0, 0], [0, y1 - y0, 0], h, col, o) // back
  }

  /** An upright tube (a truncated cone when the radii differ). */
  function tube(part: string, at: Vec3, r0: number, r1: number, height: number, h: number, c: RGB) {
    const around = Math.max(5, Math.round((Math.PI * (r0 + r1)) / h))
    const up = Math.max(1, Math.round(height / h))
    for (let i = 0; i < around; i++)
      for (let j = 0; j < up; j++) {
        const a = (2 * Math.PI * (i + (j % 2) / 2)) / around
        const t = (j + 0.5) / up
        const rad = r0 + (r1 - r0) * t
        const p: Vec3 = [at[0] + rad * Math.cos(a), at[1] + t * height, at[2] + rad * Math.sin(a)]
        const n: Vec3 = [Math.cos(a), 0, Math.sin(a)]
        const tangent: Vec3 = [-Math.sin(a), 0, Math.cos(a)]
        flat(p, tangent, [0, 1, 0], ((2 * Math.PI * rad) / around) * 0.6, (height / up) * 0.6, light(c, p, n, 0.04), part, 0.95)
      }
  }

  // Floor: planks running front to back, except under the rug.
  const RUG = { x0: -0.95, x1: 1.35, z0: -0.85, z1: 0.75 }
  const planks: RGB[] = [hex('b98a5e'), hex('a97a50'), hex('c4956a'), hex('b08257')]
  sheet('floor', [-HALF, 0, HALF], [0, 0, -2 * HALF], [2 * HALF, 0, 0], 0.075,
    (s, t) => {
      const plank = Math.floor(t * 16)
      const seam = (s * 3 + plank * 0.37) % 1 < 0.025 || (t * 16) % 1 < 0.12
      const c = planks[(plank * 3) % 4]
      return seam ? (c.map((x) => x * 0.72) as RGB) : c
    },
    { stretch: 2.4, spin: 0.03, skip: (s, t) => { const x = -HALF + t * 2 * HALF; const z = HALF - s * 2 * HALF; return x > RUG.x0 && x < RUG.x1 && z > RUG.z0 && z < RUG.z1 } })

  // Rug: terracotta border, cream field, a row of diamonds.
  sheet('rug', [RUG.x0, 0.012, RUG.z1], [RUG.x1 - RUG.x0, 0, 0], [0, 0, RUG.z0 - RUG.z1], 0.044,
    (s, t) => {
      const x = s * (RUG.x1 - RUG.x0)
      const z = t * (RUG.z1 - RUG.z0)
      const edge = Math.min(x, RUG.x1 - RUG.x0 - x, z, RUG.z1 - RUG.z0 - z)
      if (edge < 0.1) return hex('a8503a')
      if (edge < 0.17) return hex('e8dcc4')
      if (edge < 0.22) return hex('2f5d62')
      const dia = Math.abs((x % 0.46) - 0.23) + Math.abs(z - (RUG.z1 - RUG.z0) / 2) * 0.7
      return dia < 0.17 ? hex('c8794f') : hex('e3d5ba')
    })

  // Walls. The window and the picture are holes in the wall, so nearly coplanar splats never fight over order.
  const WIN = { x0: -0.35, x1: 1.15, y0: 1.12, y1: 2.08 }
  const wall = hex('ddd3c4')
  sheet('back wall', [-HALF, 0, -HALF], [2 * HALF, 0, 0], [0, TALL, 0], 0.08, () => wall,
    { jitter: 0.025, skip: (s, t) => { const x = -HALF + s * 2 * HALF; const y = t * TALL; return x > WIN.x0 && x < WIN.x1 && y > WIN.y0 && y < WIN.y1 } })
  const PIC = { z0: -0.45, z1: 0.45, y0: 1.15, y1: 1.85 }
  sheet('left wall', [-HALF, 0, HALF], [0, 0, -2 * HALF], [0, TALL, 0], 0.08, () => hex('93a89b'),
    { jitter: 0.03, skip: (s, t) => { const z = HALF - s * 2 * HALF; const y = t * TALL; return z > PIC.z0 && z < PIC.z1 && y > PIC.y0 && y < PIC.y1 } })

  // Window: sky, far hills, then a white frame just in front.
  sheet('window', [WIN.x0, WIN.y0, -HALF], [WIN.x1 - WIN.x0, 0, 0], [0, WIN.y1 - WIN.y0, 0], 0.05,
    (s, t) => {
      if (t < 0.22 + 0.08 * Math.sin(s * 7)) return hex('6f9a6a')
      return [0.55 + 0.3 * (1 - t), 0.76 + 0.16 * (1 - t), 0.98]
    }, { jitter: 0.015 })
  const frame = hex('f6f2ea')
  const bar = (x0: number, y0: number, x1: number, y1: number) => sheet('window frame', [x0, y0, -HALF + 0.03], [x1 - x0, 0, 0], [0, y1 - y0, 0], 0.033, () => frame)
  bar(WIN.x0 - 0.05, WIN.y0 - 0.05, WIN.x1 + 0.05, WIN.y0 + 0.02)
  bar(WIN.x0 - 0.05, WIN.y1 - 0.02, WIN.x1 + 0.05, WIN.y1 + 0.05)
  bar(WIN.x0 - 0.05, WIN.y0, WIN.x0 + 0.02, WIN.y1)
  bar(WIN.x1 - 0.02, WIN.y0, WIN.x1 + 0.05, WIN.y1)
  bar((WIN.x0 + WIN.x1) / 2 - 0.022, WIN.y0, (WIN.x0 + WIN.x1) / 2 + 0.022, WIN.y1)

  // Picture on the left wall: a sun over two bands of color.
  sheet('picture', [-HALF + 0.015, PIC.y0, PIC.z1], [0, 0, PIC.z0 - PIC.z1], [0, PIC.y1 - PIC.y0, 0], 0.038,
    (s, t) => {
      if (s < 0.07 || s > 0.93 || t < 0.09 || t > 0.91) return hex('3a2f2a')
      if ((s - 0.62) ** 2 * 1.65 + (t - 0.64) ** 2 < 0.028) return hex('e0a23c')
      return t < 0.38 ? hex('2f5d62') : t < 0.5 ? hex('c8694a') : hex('efe6d2')
    }, { jitter: 0.02 })

  // Sofa against the back wall.
  const sofa = hex('3f6f8f')
  const seat = hex('4d81a3')
  box('sofa', [-0.8, 0.08, -1.72], [1.3, 0.3, -0.95], 0.058, sofa)
  box('sofa seat cushion', [-0.62, 0.3, -1.5], [0.25, 0.47, -0.93], 0.052, seat)
  box('sofa seat cushion', [0.27, 0.3, -1.5], [1.12, 0.47, -0.93], 0.052, seat)
  box('sofa back', [-0.8, 0.3, -1.74], [1.3, 0.95, -1.5], 0.056, sofa)
  box('sofa arm', [-0.82, 0.3, -1.5], [-0.62, 0.66, -0.93], 0.048, sofa)
  box('sofa arm', [1.12, 0.3, -1.5], [1.32, 0.66, -0.93], 0.048, sofa)
  for (const x of [-0.72, 1.18]) for (const z of [-1.66, -1.04]) tube('sofa leg', [x, 0, z], 0.022, 0.032, 0.08, 0.028, hex('4a3526'))
  /** A puffy pillow: splats over an ellipsoid. */
  function puff(part: string, at: Vec3, a: number, b: number, c: number, n: number, col: RGB, stripe: RGB) {
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n
      const phi = i * 2.39996
      const q = Math.sqrt(1 - y * y)
      const d: Vec3 = [q * Math.cos(phi), y, q * Math.sin(phi)]
      const p: Vec3 = [at[0] + a * d[0], at[1] + b * d[1], at[2] + c * d[2]]
      const normal = normalize([d[0] / a, d[1] / b, d[2] / c])
      const u = normalize(cross(Math.abs(normal[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], normal))
      const s = 2.2 * Math.sqrt((a * b + b * c + a * c) / 3 / n)
      flat(p, u, cross(normal, u), s, s * 0.8, light(Math.abs(d[0] * a) % 0.09 < 0.028 ? stripe : col, p, normal, 0.04), part, 0.96, 1)
    }
  }
  puff('mustard pillow', [-0.37, 0.65, -1.38], 0.22, 0.2, 0.1, 230, hex('d99a2b'), hex('e8b85a'))
  puff('coral pillow', [0.86, 0.64, -1.39], 0.2, 0.18, 0.09, 200, hex('c8604a'), hex('e8dcc4'))

  // Coffee table on the rug.
  const wood = hex('6b4a32')
  box('coffee table', [-0.22, 0.34, -0.26], [0.78, 0.4, 0.26], 0.042, wood, 0.08)
  for (const x of [-0.17, 0.73]) for (const z of [-0.21, 0.21]) tube('table leg', [x, 0, z], 0.018, 0.026, 0.34, 0.03, hex('3a2a1e'))
  box('book', [0.02, 0.4, -0.12], [0.3, 0.435, 0.08], 0.03, hex('e4e0d6'))
  box('book', [0.05, 0.435, -0.1], [0.28, 0.47, 0.06], 0.03, hex('a8503a'))
  tube('mug', [0.55, 0.4, 0.04], 0.05, 0.055, 0.11, 0.022, hex('f1ece0'))

  // Floor lamp in the corner, with a soft halo of faint splats around the shade.
  tube('lamp base', [LAMP[0], 0, LAMP[2]], 0.18, 0.13, 0.04, 0.035, hex('2b2a2e'))
  tube('lamp pole', [LAMP[0], 0.04, LAMP[2]], 0.017, 0.017, 1.24, 0.035, hex('2b2a2e'))
  const shadeAt = LAMP[1] - 0.17
  const before = out.length
  tube('lamp shade', [LAMP[0], shadeAt, LAMP[2]], 0.24, 0.14, 0.34, 0.038, hex('f3d9a0'))
  for (let i = before; i < out.length; i++) out[i].color = [1, 0.86 + between(-0.04, 0.04), 0.58 + between(-0.05, 0.05)]
  for (let i = 0; i < 70; i++) {
    const d = normalize([between(-1, 1), between(-1, 1), between(-1, 1)])
    const k = between(0.15, 0.34)
    const s = between(0.06, 0.12)
    out.push({ center: [LAMP[0] + d[0] * k, LAMP[1] + d[1] * k, LAMP[2] + d[2] * k], scale: [s, s, s], rotation: [1, 0, 0, 0], opacity: between(0.025, 0.06), color: [1, 0.84, 0.52], part: 'lamp glow' })
  }

  // A potted plant by the left wall.
  tube('plant pot', [-1.45, 0, 0.85], 0.13, 0.18, 0.34, 0.036, hex('b9603f'))
  for (let i = 0; i < 420; i++) {
    const d = normalize([between(-1, 1), between(-1, 1), between(-1, 1)])
    const k = Math.cbrt(r())
    const p: Vec3 = [-1.45 + d[0] * k * 0.26, 0.74 + d[1] * k * 0.42, 0.85 + d[2] * k * 0.26]
    const axis = normalize([between(-1, 1), between(-0.4, 1), between(-1, 1)])
    const side = normalize(cross(axis, Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]))
    const c = r() < 0.5 ? hex('3f7d4a') : hex('5f9a55')
    flat(p, axis, side, 0.048, 0.018, light(c, p, d, 0.15), 'plant leaf', 0.95)
  }

  // Shuffle: like a real splat file, the order of the list says nothing about depth.
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
