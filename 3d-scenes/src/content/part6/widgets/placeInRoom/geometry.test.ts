import { describe, expect, it } from 'vitest'
import { airUnder, box, distanceTo, footprint, gapProfile, insideRect, overlaps, supportOf, toLocal, toWorld, walkPath } from './geometry'

// box(x, y, z, width, height, depth, yaw): y is up, floor points are [x, z].
const close = (a: number[], b: number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 9))

describe('transforms', () => {
  it('turns a quarter about +y, then shifts', () => {
    const b = box(1, 0, 2, 4, 1, 2, Math.PI / 2)
    close(toWorld(b, [1, 0]), [1, 1]) // right-handed about y: +x goes to -z
    close(toWorld(b, [0, 1]), [2, 2]) // and +z goes to +x
    close(toLocal(b, [1, 1]), [1, 0])
    close(footprint(b)[0], [0, 4]) // local corner (x -2, z -1)
  })
})

describe('oriented box overlap', () => {
  const unit = box(0, 0, 0, 1, 1, 1)
  it('needs overlap on the floor and in height; touching does not count', () => {
    expect(overlaps(unit, box(0.9, 0, 0, 1, 1, 1))).toBe(true)
    expect(overlaps(unit, box(1, 0, 0, 1, 1, 1))).toBe(false)
    expect(overlaps(unit, box(0, 1, 0, 1, 1, 1))).toBe(false)
    expect(overlaps(unit, box(0, 0.99, 0, 1, 1, 1))).toBe(true)
  })
  it('sees that a turned square reaches further along x, but not into the corner', () => {
    // At 45 degrees a unit square reaches 0.707 from its centre along x, so it meets the other (reach 0.5) below 1.207.
    expect(overlaps(unit, box(1.15, 0, 0, 1, 1, 1, Math.PI / 4))).toBe(true)
    expect(overlaps(unit, box(1.25, 0, 0, 1, 1, 1, Math.PI / 4))).toBe(false)
    // Their axis-aligned bounds overlap here, but the diagonal axis separates them.
    expect(overlaps(unit, box(1, 0, 1, 1, 1, 1, Math.PI / 4))).toBe(false)
  })
})

describe('containment and support', () => {
  const room = { x0: 0, z0: 0, x1: 4, z1: 3 }
  it('needs every corner inside', () => {
    expect(insideRect(box(1, 0, 1, 2, 1, 2), room)).toBe(true)
    expect(insideRect(box(1, 0, 1, 2, 1, 2, Math.PI / 4), room)).toBe(false) // corner reaches 1 - 1.414 < 0
  })
  const desk = [{ name: 'desk', y: 0.75, area: box(2, 0, 1, 1, 0.75, 0.6) }]
  it('needs the right height and the centre over the surface', () => {
    expect(supportOf(box(2.4, 0.75, 1, 0.4, 0.3, 0.2), desk)?.name).toBe('desk')
    expect(supportOf(box(2.6, 0.75, 1, 0.4, 0.3, 0.2), desk)).toBeUndefined()
    expect(supportOf(box(2, 0.8, 1, 0.4, 0.3, 0.2), desk)).toBeUndefined()
  })
  it('measures floor distance to a footprint', () => {
    expect(distanceTo(box(0, 0, 0, 2, 1, 2), [4, 5])).toBeCloseTo(5)
    expect(distanceTo(box(0, 0, 0, 2, 1, 2), [0.5, 0])).toBe(0)
  })
})

describe('walkway search', () => {
  const room = { x0: 0, z0: 0, x1: 3, z1: 2 }
  const wall = (gap: number) => [box(1.5, 0, (2 - gap) / 2, 0.2, 1, 2 - gap)] // leaves a gap against the room wall
  it('passes a 70 cm gap and not a 50 cm one with a 60 cm walker', () => {
    expect(walkPath([0.5, 0.5], [2.5, 0.5], wall(0.7), room, 0.3)).not.toBeNull()
    expect(walkPath([0.5, 0.5], [2.5, 0.5], wall(0.5), room, 0.3)).toBeNull()
  })
})

describe('air under a point', () => {
  it('measures down to the highest part below, or to the floor', () => {
    const parts = [box(0, 0, 0, 1, 0.4, 1), box(0, 2, 0, 1, 0.1, 1)]
    expect(airUnder(0.8, [0, 0], parts)).toBe(0.4)
    expect(airUnder(0.15, [3, 0], parts)).toBe(0.15)
  })
})

describe('air under a flat sheet', () => {
  it('is the sheet height minus whatever is below', () => {
    const parts = [box(0, 0, 0.25, 1, 0.4, 0.5), box(0, 0, 0.75, 1, 0.6, 0.5)]
    const spans = gapProfile(box(0, 0.8, 0.5, 1, 0.01, 1), parts, 0)
    expect(spans.map((s) => s.gap)).toEqual([0.4, 0.2])
    expect(spans[0].to).toBeCloseTo(0.5)
  })
})
