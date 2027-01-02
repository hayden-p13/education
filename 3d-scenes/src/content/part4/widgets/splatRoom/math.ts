// The math of the splat renderer, as pure functions. The shader in renderer.ts repeats covariance projection and
// the falloff on the GPU; the headless check compares its pixels with compositeFrontToBack here.
//
// Frames: world is right handed with y up. The camera follows OpenCV: x right, y down, z forward.
// Pixels: u to the right, v down. Quaternions are (w, x, y, z).

export type Vec3 = [number, number, number]
export type Quat = [number, number, number, number]
/** Row-major 3 x 3. */
export type Mat3 = [number, number, number, number, number, number, number, number, number]
/** Symmetric 2 x 2 [[xx, xy], [xy, yy]]. */
export type Sym2 = { xx: number; xy: number; yy: number }

export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const normalize = (a: Vec3): Vec3 => {
  const n = Math.hypot(a[0], a[1], a[2]) || 1
  return [a[0] / n, a[1] / n, a[2] / n]
}
export const mulVec = (m: Mat3, v: Vec3): Vec3 => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
]
export const transpose = (m: Mat3): Mat3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
export function mul(a: Mat3, b: Mat3): Mat3 {
  const out = new Array<number>(9)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]
  return out as Mat3
}

/** Rotation matrix of a quaternion (normalized first). Its columns are the splat's three axes in the world. */
export function quatToMat(q: Quat): Mat3 {
  const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1
  const [w, x, y, z] = [q[0] / n, q[1] / n, q[2] / n, q[3] / n]
  return [
    1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y),
    2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x),
    2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y),
  ]
}

/** Quaternion of a rotation matrix (w >= 0). */
export function matToQuat(m: Mat3): Quat {
  const tr = m[0] + m[4] + m[8]
  let q: Quat
  if (tr > 0) {
    const s = 2 * Math.sqrt(tr + 1)
    q = [s / 4, (m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s]
  } else if (m[0] > m[4] && m[0] > m[8]) {
    const s = 2 * Math.sqrt(1 + m[0] - m[4] - m[8])
    q = [(m[7] - m[5]) / s, s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s]
  } else if (m[4] > m[8]) {
    const s = 2 * Math.sqrt(1 + m[4] - m[0] - m[8])
    q = [(m[2] - m[6]) / s, (m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s]
  } else {
    const s = 2 * Math.sqrt(1 + m[8] - m[0] - m[4])
    q = [(m[3] - m[1]) / s, (m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4]
  }
  return q[0] < 0 ? [-q[0], -q[1], -q[2], -q[3]] : q
}

/** Covariance of a splat: R diag(s1², s2², s3²) Rᵀ, with s the standard deviations along its axes. */
export function covariance(scale: Vec3, q: Quat): Mat3 {
  const R = quatToMat(q)
  const S: Mat3 = [scale[0] ** 2, 0, 0, 0, scale[1] ** 2, 0, 0, 0, scale[2] ** 2]
  return mul(mul(R, S), transpose(R))
}

export type Camera = {
  eye: Vec3
  /** World to camera rotation: rows are the camera's right, down and forward directions. */
  W: Mat3
  fx: number
  fy: number
  cx: number
  cy: number
}

export type Orbit = { yaw: number; pitch: number; dist: number; target: Vec3 }

/** Camera on a sphere around the target. Yaw 0 looks along -z; positive yaw moves the eye toward +x. Radians. */
export function orbitCamera(o: Orbit, f: number, width: number, height: number): Camera {
  const out: Vec3 = [Math.sin(o.yaw) * Math.cos(o.pitch), Math.sin(o.pitch), Math.cos(o.yaw) * Math.cos(o.pitch)]
  const eye: Vec3 = [o.target[0] + o.dist * out[0], o.target[1] + o.dist * out[1], o.target[2] + o.dist * out[2]]
  const forward = normalize(sub(o.target, eye))
  const right = normalize(cross(forward, [0, 1, 0]))
  const down = cross(forward, right)
  return { eye, W: [...right, ...down, ...forward] as Mat3, fx: f, fy: f, cx: width / 2, cy: height / 2 }
}

export const toCamera = (cam: Camera, p: Vec3): Vec3 => mulVec(cam.W, sub(p, cam.eye))

/** Pinhole projection of a camera-frame point with z > 0. */
export const projectPoint = (cam: Camera, pc: Vec3): [number, number] => [cam.fx * (pc[0] / pc[2]) + cam.cx, cam.fy * (pc[1] / pc[2]) + cam.cy]

/** Jacobian of the projection at pc, 2 x 3, row-major: the best affine stand-in for the perspective divide. */
export function jacobian(cam: Camera, pc: Vec3): [number, number, number, number, number, number] {
  const [x, y, z] = pc
  return [cam.fx / z, 0, (-cam.fx * x) / (z * z), 0, cam.fy / z, (-cam.fy * y) / (z * z)]
}

/** Screen covariance in pixels²: J W Σ Wᵀ Jᵀ, plus `blur` pixels² on the diagonal (as the 3DGS rasterizer does). */
export function screenCovariance(cam: Camera, mean: Vec3, cov: Mat3, blur = 0): Sym2 {
  const C = mul(mul(cam.W, cov), transpose(cam.W))
  const J = jacobian(cam, toCamera(cam, mean))
  const quad = (a: number, b: number) => {
    let s = 0
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += J[3 * a + i] * C[3 * i + j] * J[3 * b + j]
    return s
  }
  return { xx: quad(0, 0) + blur, xy: quad(0, 1), yy: quad(1, 1) + blur }
}

/** Standard deviations along the major and minor axes of a 2D covariance, and the major axis angle (radians, v down). */
export function ellipseAxes(S: Sym2): { major: number; minor: number; angle: number } {
  const mid = (S.xx + S.yy) / 2
  const r = Math.hypot((S.xx - S.yy) / 2, S.xy)
  const angle = r === 0 ? 0 : 0.5 * Math.atan2(2 * S.xy, S.xx - S.yy)
  return { major: Math.sqrt(Math.max(mid + r, 0)), minor: Math.sqrt(Math.max(mid - r, 0)), angle }
}

/** Splats are drawn out to this many standard deviations. */
export const CUTOFF = 3

/** Opacity of a splat at a pixel offset (dx, dy) from its center: o exp(-½ dᵀ S⁻¹ d), zero past the cutoff. */
export function alphaAt(opacity: number, S: Sym2, dx: number, dy: number): number {
  const det = S.xx * S.yy - S.xy * S.xy
  if (det <= 0) return 0
  const d2 = (S.yy * dx * dx - 2 * S.xy * dx * dy + S.xx * dy * dy) / det
  return d2 > CUTOFF * CUTOFF ? 0 : opacity * Math.exp(-0.5 * d2)
}

export type Layer = { color: Vec3; alpha: number }

/** "Over" blending, far to near: each layer covers what is already there. `layers` is listed back first. */
export function compositeBackToFront(layers: Layer[], background: Vec3): Vec3 {
  let c: Vec3 = [...background]
  for (const l of layers) c = [0, 1, 2].map((i) => l.color[i] * l.alpha + c[i] * (1 - l.alpha)) as Vec3
  return c
}

/** The same sum near to far, carrying the light that still gets through (T). `layers` is listed front first. */
export function compositeFrontToBack(layers: Layer[], background: Vec3): { color: Vec3; weights: number[]; through: number } {
  const c: Vec3 = [0, 0, 0]
  let T = 1
  const weights: number[] = []
  for (const l of layers) {
    const w = T * l.alpha
    weights.push(w)
    for (let i = 0; i < 3; i++) c[i] += w * l.color[i]
    T *= 1 - l.alpha
  }
  return { color: [0, 1, 2].map((i) => c[i] + T * background[i]) as Vec3, weights, through: T }
}

/** Indices ordered far to near by depth (counting sort on 65536 depth buckets, stable within a bucket). */
export function sortBackToFront(depth: Float32Array, out = new Uint32Array(depth.length)): Uint32Array {
  let lo = Infinity
  let hi = -Infinity
  for (const d of depth) {
    if (d < lo) lo = d
    if (d > hi) hi = d
  }
  const k = hi > lo ? 65535 / (hi - lo) : 0
  const count = new Uint32Array(65536)
  const key = new Uint16Array(depth.length)
  for (let i = 0; i < depth.length; i++) {
    key[i] = (hi - depth[i]) * k // the typed array truncates to a whole bucket; count with that, not the fraction
    count[key[i]]++
  }
  for (let i = 0, sum = 0; i < 65536; i++) {
    const c = count[i]
    count[i] = sum
    sum += c
  }
  for (let i = 0; i < depth.length; i++) out[count[key[i]]++] = i
  return out
}
