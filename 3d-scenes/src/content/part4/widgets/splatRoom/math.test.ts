// Every expected number here is worked by hand in the comment beside it.
import { describe, expect, it } from 'vitest'
import {
  alphaAt, compositeBackToFront, compositeFrontToBack, covariance, ellipseAxes, jacobian, matToQuat, orbitCamera,
  projectPoint, quatToMat, screenCovariance, sortBackToFront, toCamera, type Layer, type Mat3, type Quat,
} from './math'

const close = (got: readonly number[], want: readonly number[], digits = 9) => {
  expect(got.length).toBe(want.length)
  got.forEach((g, i) => expect(g).toBeCloseTo(want[i], digits))
}
const h = Math.SQRT1_2
const Z90: Quat = [h, 0, 0, h] // 90 degrees about z: (cos 45, 0, 0, sin 45)

describe('covariance = R diag(s²) Rᵀ', () => {
  it('is diagonal for an unturned splat: 2, 1, 0.5 give 4, 1, 0.25', () => {
    close(covariance([2, 1, 0.5], [1, 0, 0, 0]), [4, 0, 0, 0, 1, 0, 0, 0, 0.25])
  })
  it('swaps the x and y variances when turned 90 degrees about z', () => {
    close(covariance([2, 1, 0.5], Z90), [1, 0, 0, 0, 4, 0, 0, 0, 0.25])
  })
  it('gets an off-diagonal term at 45 degrees: (4+1)/2 = 2.5 and (4-1)/2 = 1.5', () => {
    const q: Quat = [Math.cos(Math.PI / 8), 0, 0, Math.sin(Math.PI / 8)]
    close(covariance([2, 1, 1], q), [2.5, 1.5, 0, 1.5, 2.5, 0, 0, 0, 1])
  })
  it('accepts an unnormalized quaternion', () => {
    close(quatToMat([2 * h, 0, 0, 2 * h]), [0, -1, 0, 1, 0, 0, 0, 0, 1])
  })
  it('turns a rotation matrix back into its quaternion, on every branch', () => {
    for (const q of [Z90, [0.9, 0.1, -0.3, 0.2], [0.1, 0.9, 0.1, 0.1], [0.1, 0.1, 0.9, 0.1], [0.1, 0.1, 0.1, 0.9]] as Quat[]) {
      const n = Math.hypot(...q)
      close(matToQuat(quatToMat(q)), q.map((x) => x / n))
    }
  })
})

// Eye 5 m along +z, looking at the origin, f = 500 px, 640 x 480 image.
const cam = orbitCamera({ yaw: 0, pitch: 0, dist: 5, target: [0, 0, 0] }, 500, 640, 480)

describe('camera and projection', () => {
  it('has camera x right, y down, z forward', () => {
    close(cam.eye, [0, 0, 5])
    close(cam.W, [1, 0, 0, 0, -1, 0, 0, 0, -1])
    close(toCamera(cam, [1, 1, 0]), [1, -1, 5])
  })
  it('projects (1, -1, 5) to u = 500/5 + 320 = 420, v = -100 + 240 = 140', () => {
    close(projectPoint(cam, [1, -1, 5]), [420, 140])
  })
  it('has the Jacobian [[f/z, 0, -fx/z²], [0, f/z, -fy/z²]]', () => {
    close(jacobian(cam, [1, -1, 5]), [100, 0, -20, 0, 100, 20])
  })
  it('turns a round 10 cm splat on the axis into a circle of (500 x 0.1 / 5)² = 100 px²', () => {
    const S = screenCovariance(cam, [0, 0, 0], covariance([0.1, 0.1, 0.1], [1, 0, 0, 0]))
    close([S.xx, S.xy, S.yy], [100, 0, 100])
  })
  it('stretches it off axis: at x = 1, xx = 0.01 x (100² + 20²) = 104', () => {
    const S = screenCovariance(cam, [1, 0, 0], covariance([0.1, 0.1, 0.1], [1, 0, 0, 0]))
    close([S.xx, S.xy, S.yy], [104, 0, 100])
  })
  it('flips the sign of the tilt, because world y is up and screen v is down', () => {
    // World covariance [[2.5, 1.5], [1.5, 2.5]] x 1e-2 becomes 1e4 times that on screen with xy negated.
    const C = covariance([0.2, 0.1, 0.1], [Math.cos(Math.PI / 8), 0, 0, Math.sin(Math.PI / 8)])
    const S = screenCovariance(cam, [0, 0, 0], C, 0.3)
    close([S.xx, S.xy, S.yy], [250.3, -150, 250.3], 6)
    expect(ellipseAxes(S).angle).toBeCloseTo(-Math.PI / 4)
  })
})

describe('outline and falloff', () => {
  it('[[2.5, 1.5], [1.5, 2.5]] has variances 4 and 1 at 45 degrees', () => {
    const e = ellipseAxes({ xx: 2.5, xy: 1.5, yy: 2.5 })
    close([e.major, e.minor, e.angle], [2, 1, Math.PI / 4])
  })
  it('is o e^-0.5 one standard deviation out, along either axis', () => {
    const S = { xx: 4, xy: 0, yy: 1 }
    expect(alphaAt(0.8, S, 0, 0)).toBeCloseTo(0.8)
    expect(alphaAt(0.8, S, 2, 0)).toBeCloseTo(0.4852245, 6)
    expect(alphaAt(0.8, S, 0, 1)).toBeCloseTo(0.4852245, 6)
    expect(alphaAt(0.8, S, 6.1, 0)).toBe(0) // past 3 standard deviations
  })
})

const red: Layer = { color: [1, 0, 0], alpha: 0.5 }
const blue: Layer = { color: [0, 0, 1], alpha: 0.5 }

describe('compositing', () => {
  it('far red then near blue over black is (0.25, 0, 0.5)', () => {
    close(compositeBackToFront([red, blue], [0, 0, 0]), [0.25, 0, 0.5])
  })
  it('front to back gives the same, with weights 0.5 and 0.25 and 0.25 of the light through', () => {
    const f = compositeFrontToBack([blue, red], [0, 0, 0])
    close(f.color, [0.25, 0, 0.5])
    close(f.weights, [0.5, 0.25])
    expect(f.through).toBe(0.25)
  })
  it('the two directions agree over a colored background', () => {
    const layers: Layer[] = [red, { color: [0.2, 0.9, 0.4], alpha: 0.3 }, blue, { color: [1, 1, 0], alpha: 0.8 }]
    close(compositeFrontToBack([...layers].reverse(), [0.1, 0.2, 0.3]).color, compositeBackToFront(layers, [0.1, 0.2, 0.3]))
  })
  it('depends on the order', () => {
    close(compositeBackToFront([blue, red], [0, 0, 0]), [0.5, 0, 0.25])
  })
  it('sorts far to near', () => {
    expect([...sortBackToFront(Float32Array.from([2, 5, 1, 4]))]).toEqual([1, 3, 0, 2])
    expect([...sortBackToFront(Float32Array.from([3, 3, 3]))]).toEqual([0, 1, 2])
  })
})

it('keeps the covariance symmetric for a general splat', () => {
  const C: Mat3 = covariance([0.3, 0.1, 0.02], [0.7, 0.2, -0.5, 0.4])
  close([C[1], C[2], C[5]], [C[3], C[6], C[7]])
  // The trace does not change under rotation.
  expect(C[0] + C[4] + C[8]).toBeCloseTo(0.09 + 0.01 + 0.0004)
})
