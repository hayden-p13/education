import { describe, expect, it } from 'vitest'
import { distanceFromShift, LAB, match, MUG, oneDotRange, project, row, shiftOf, spotX, starHidden, VIEWS, W, H, WALL_Z, cameraX, HALF, type Paint, type Side } from './stereo'

const gaps = Array.from({ length: 10 }, (_, i) => (i + 1) * LAB.gaps.step)
const at = (x: number, gap: number, paint: Paint) => match(row('left', gap, paint), row('right', gap, paint), x)

describe('lesson 07 geometry', () => {
  it('near things shift more than far things', () => {
    // "the near mug jumps much farther than the clock"
    for (let z = VIEWS.near; z <= VIEWS.far; z += 0.1) {
      const u = (s: Side) => project(VIEWS.mugX, 0, z, cameraX(s, VIEWS.gap)).u
      expect(u('left') - u('right')).toBeCloseTo(shiftOf(VIEWS.gap, z), 9)
      expect(shiftOf(VIEWS.gap, z)).toBeGreaterThan(shiftOf(VIEWS.gap, WALL_Z))
      expect(distanceFromShift(VIEWS.gap, shiftOf(VIEWS.gap, z))).toBeCloseTo(z, 9)
    }
  })
  it('the jump changes a lot up close and very little far away', () => {
    // "the same step changes the jump a lot up close and hardly at all far away"
    const change = (z: number) => shiftOf(VIEWS.gap, z) - shiftOf(VIEWS.gap, z + 0.6)
    expect(change(VIEWS.near)).toBeGreaterThan(20)
    expect(change(VIEWS.far - 0.6)).toBeLessThan(5)
    // "a small move far back changes it by a pixel or less"
    expect(shiftOf(VIEWS.gap, VIEWS.far - 0.1) - shiftOf(VIEWS.gap, VIEWS.far)).toBeLessThan(1)
    // Peek: 280 × 6 ÷ 14 = 120 cm
    expect(distanceFromShift(0.06, 14)).toBeCloseTo(1.2, 9)
  })
  it('everything stays inside both pictures', () => {
    const inside = (x: number, y: number, z: number, gap: number) => {
      for (const s of ['left', 'right'] as const) {
        const p = project(x, y, z, cameraX(s, gap))
        expect(p.u).toBeGreaterThan(0)
        expect(p.u).toBeLessThan(W)
        expect(p.v).toBeGreaterThan(0)
        expect(p.v).toBeLessThan(H)
      }
    }
    for (const z of [VIEWS.near, VIEWS.far]) for (const dx of [-1, 1]) inside(VIEWS.mugX + (dx * MUG.w) / 2 + 0.07, MUG.h / 2, z, VIEWS.gap)
    for (const g of gaps) {
      for (const t of [LAB.clock, LAB.star]) for (const d of [-1, 1]) inside(t.x + d * t.r, t.y + d * t.r, WALL_Z, g)
      inside(LAB.mugX + MUG.w / 2 + 0.07, 0, LAB.mugZ, g)
    }
  })
  it('a wider gap makes the far clock less rough', () => {
    // "with a narrow gap, one pixel changes the clock's distance by meters; with a wide gap, by little"
    const spread = gaps.map((g) => oneDotRange(g, WALL_Z).far - oneDotRange(g, WALL_Z).near)
    for (let i = 1; i < spread.length; i++) expect(spread[i]).toBeLessThan(spread[i - 1])
    expect(spread[0]).toBeGreaterThan(3)
    expect(spread[9]).toBeLessThan(0.5)
  })
  it('a wider gap hides the star from the right camera only', () => {
    // "with a narrow gap both cameras see the star; widen it and the mug hides it from the right camera"
    expect(starHidden(gaps[0], 'right')).toBe(0)
    expect(starHidden(gaps[9], 'right')).toBe(1)
    for (let i = 1; i < gaps.length; i++) expect(starHidden(gaps[i], 'right')).toBeGreaterThanOrEqual(starHidden(gaps[i - 1], 'right'))
    for (const g of gaps) expect(starHidden(g, 'left')).toBe(0)
  })
})

describe('lesson 07 matcher', () => {
  const inner = (gap: number) => {
    const edge = spotX('edge', gap)
    const width = Math.round((280 * MUG.w) / LAB.mugZ)
    return Array.from({ length: width - 2 * HALF - 4 }, (_, i) => edge + HALF + 2 + i)
  }
  it('finds every spot of the striped mug, and reads its true distance', () => {
    for (const g of gaps)
      for (const x of inner(g)) {
        const m = at(x, g, 'striped')
        expect(m.found).toBe(true)
        expect(distanceFromShift(g, m.shift)).toBeCloseTo(LAB.mugZ, 6)
      }
  })
  it('cannot place the middle of the plain mug', () => {
    for (const g of gaps) {
      const m = at(spotX('middle', g), g, 'plain')
      expect(m.found).toBe(false)
      expect(m.max - m.min).toBeGreaterThan(15)
    }
  })
  it('still finds the outline of the plain mug', () => {
    for (const g of gaps) {
      const m = at(spotX('edge', g), g, 'plain')
      expect(m.found).toBe(true)
      expect(distanceFromShift(g, m.shift)).toBeCloseTo(LAB.mugZ, 6)
    }
  })
  it('cannot place bare wall, however the mug is painted', () => {
    for (const g of gaps) for (const p of ['striped', 'plain'] as const) expect(at(spotX('wall', g), g, p).found).toBe(false)
  })
})
