import { describe, expect, it } from 'vitest'
import { compositeBackToFront, type Vec3 } from './math'
import { HALF, TALL, buildRoom, type Splat } from './scene'
import { BAD_CASE, HOME, cameraFor, drawOrder, layersAt, pick, prepare } from './view'

const room = buildRoom()

describe('the synthetic room', () => {
  it('is the same every time for one seed', () => {
    expect(buildRoom()).toEqual(room)
    expect(buildRoom(8)).not.toEqual(room)
  })
  it('has a few thousand valid splats inside the corner', () => {
    expect(room.length).toBeGreaterThan(5000)
    expect(room.length).toBeLessThan(15000)
    for (const s of room) {
      expect(Math.hypot(...s.rotation)).toBeCloseTo(1, 6)
      expect(Math.min(...s.scale)).toBeGreaterThan(0)
      expect(s.opacity).toBeGreaterThan(0)
      expect(s.opacity).toBeLessThanOrEqual(1)
      expect(Math.max(Math.abs(s.center[0]), Math.abs(s.center[2]))).toBeLessThan(HALF + 0.1)
      expect(s.center[1]).toBeGreaterThan(-0.05)
      expect(s.center[1]).toBeLessThan(TALL + 0.1)
    }
  })
  it('has the things a living room corner has', () => {
    const parts = new Set(room.map((s) => s.part))
    for (const p of ['floor', 'rug', 'back wall', 'left wall', 'window', 'sofa', 'sofa seat cushion', 'lamp shade', 'coffee table', 'plant leaf']) expect(parts).toContain(p)
  })
})

const ball = (z: number, color: Vec3): Splat => ({ center: [-0.15, 0.72, z], scale: [0.2, 0.2, 0.2], rotation: [1, 0, 0, 0], opacity: 0.8, color, part: 'test' })
const straight = { yaw: 0, pitch: 0, dist: 5 } // looks along -z at (-0.15, 0.72, -0.4)

describe('picking and draw order', () => {
  const scene = prepare([ball(0.4, [0, 0, 1]), ball(-1.2, [1, 0, 0])])
  const cam = cameraFor(straight, 600, 400)
  it('draws the far splat first', () => {
    expect([...drawOrder(scene, cam)]).toEqual([1, 0])
  })
  it('picks the splat that contributes most to the pixel', () => {
    expect(pick(scene, cam, 300, 200)).toBe(0)
    expect(pick(scene, cam, 5, 5)).toBeUndefined()
  })
  it('finds a tiny splat near the tap', () => {
    expect(pick(scene, cam, 308, 200, 0.001)).toBe(0)
  })
  it('gives blue over red in the right order and red over blue in file order', () => {
    const at = (order: ArrayLike<number>) => compositeBackToFront(layersAt(scene, cam, order, 300, 200), [0, 0, 0])
    expect(at(drawOrder(scene, cam))[2]).toBeCloseTo(0.8)
    expect(at([0, 1])[0]).toBeCloseTo(0.8)
  })
  it('changes the picture when the order is frozen and the view turns', () => {
    const full = prepare(room)
    const a = cameraFor({ ...HOME, yaw: 6 }, 600, 450)
    const b = cameraFor({ ...HOME, yaw: 84 }, 600, 450)
    const frozen = drawOrder(full, a)
    const fresh = drawOrder(full, b)
    let wrong = 0
    let seen = 0
    for (let x = 60; x < 600; x += 60)
      for (let y = 60; y < 450; y += 50) {
        const p = compositeBackToFront(layersAt(full, b, frozen, x, y), [0, 0, 0])
        const q = compositeBackToFront(layersAt(full, b, fresh, x, y), [0, 0, 0])
        seen++
        if (p.some((v, i) => Math.abs(v - q[i]) > 0.06)) wrong++
      }
    expect(wrong / seen).toBeGreaterThan(0.1)
  })
  it('paints through the sofa and table in the "far view" pair', () => {
    const full = prepare(room)
    const old = drawOrder(full, cameraFor(BAD_CASE.from, 600, 450))
    const cam = cameraFor(BAD_CASE.to, 600, 450)
    const fresh = drawOrder(full, cam)
    let wrong = 0
    let seen = 0
    for (let x = 40; x < 600; x += 30)
      for (let y = 30; y < 450; y += 30) {
        const p = compositeBackToFront(layersAt(full, cam, old, x, y), [0.9, 0.9, 1])
        const q = compositeBackToFront(layersAt(full, cam, fresh, x, y), [0.9, 0.9, 1])
        seen++
        if (p.some((v, i) => Math.abs(v - q[i]) > 16 / 255)) wrong++
      }
    expect(wrong / seen).toBeGreaterThan(0.15)
  })
})
