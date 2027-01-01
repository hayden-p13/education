import { describe, expect, it } from 'vitest'
import { addGrain, grayOf, SCENE, SCENE_COLOR, shadowEdge, W } from './scene'
import { piles, responseAt, responseMap, smooth, SPOTS, strengths } from './stencil'

const across = (img = SCENE) => strengths(responseMap(img, 'across'))

describe('the stencil on the drawn table', () => {
  it('works on the gray version of the color drawing', () => {
    expect(SCENE).toEqual(SCENE_COLOR.map(grayOf))
    expect([grayOf([0, 0, 0]), grayOf([255, 255, 255])]).toEqual([0, 100])
  })
  it('gives zero on flat areas', () => {
    expect(responseAt(SCENE, 'across', SPOTS.table.x, SPOTS.table.y)).toBe(0)
    expect(across().bare).toBe(0)
  })
  it('gives the numbers the text states at the named spots', () => {
    const r = (k: keyof typeof SPOTS) => responseAt(SCENE, 'across', SPOTS[k].x, SPOTS[k].y)
    expect([r('plate'), r('stripe'), r('shadow')]).toEqual([60, 54, -75])
  })
  it('gives the shadow a stronger response than the plate', () => {
    const r = (k: 'plate' | 'shadow') => Math.abs(responseAt(SCENE, 'across', SPOTS[k].x, SPOTS[k].y))
    expect(r('shadow')).toBeGreaterThanOrEqual(70)
    expect(r('shadow')).toBeGreaterThan(r('plate') * 1.2)
    expect(across().shadow).toBeGreaterThan(across().plate * 1.2)
  })
  it('flips the sign when the bright side flips', () => {
    // the plate's left and right rim
    expect(responseAt(SCENE, 'across', 6, 20)).toBeGreaterThan(0)
    expect(responseAt(SCENE, 'across', 36, 20)).toBeLessThan(0)
  })
  it('shows piles that add up to the response', () => {
    const p = piles(SCENE, SPOTS.shadow.x, SPOTS.shadow.y)
    expect([p.plusSum, p.minusSum, p.response]).toEqual([111, 186, -75])
  })
  it('misses the shadow edge when it asks about top and bottom instead', () => {
    const down = responseMap(SCENE, 'down')
    expect(strengths(down).shadow).toBeLessThan(across().shadow / 2)
    expect(Math.abs(down[5 * W + 21])).toBeGreaterThan(30) // the top of the plate
  })
})

describe('grain and smoothing', () => {
  const grainy = addGrain(SCENE, 8)
  it('grain alone makes bare table answer about as strongly as the plate edge', () => {
    expect(across(grainy).bare).toBeGreaterThan(35)
  })
  it('a little smoothing removes most of the grain response but keeps the shadow', () => {
    const after = across(smooth(grainy, 1))
    expect(after.bare).toBeLessThan(across(grainy).bare / 2)
    expect(after.shadow).toBeGreaterThan(40)
    expect(after.shadow).toBeGreaterThan(after.plate)
  })
  it('smoothing never removes the shadow edge: it stays stronger than the plate edge', () => {
    for (const passes of [1, 6]) {
      const s = across(smooth(SCENE, passes))
      expect(s.shadow).toBeGreaterThan(s.plate)
      expect(s.shadow).toBeGreaterThan(20)
    }
  })
  it('a lot of smoothing weakens real edges', () => {
    expect(across(smooth(SCENE, 6)).plate).toBeLessThan(across().plate * 0.7)
    expect(across(smooth(SCENE, 6)).shadow).toBeLessThan(across().shadow * 0.7)
  })
  it('leaves a picture without grain alone when the amount is zero', () => {
    expect(addGrain(SCENE, 0)).toBe(SCENE)
  })
  it('makes the shadow’s edge the strongest line in the whole clean picture', () => {
    const map = responseMap(SCENE, 'across').map(Math.abs)
    const max = Math.max(...map)
    const onShadow = (i: number) => [-1, 0].includes((i % W) - shadowEdge(Math.floor(i / W)))
    map.forEach((v, i) => v === max && expect(onShadow(i)).toBe(true))
    // nowhere on the lit part of the plate's rim answers as strongly as the shadow's edge on bare cloth
    const onLitRim = (i: number) => {
      const d = Math.hypot((i % W) - 21, Math.floor(i / W) - 20)
      return d > 14 && d < 16.5 && (i % W) - shadowEdge(Math.floor(i / W)) < -2
    }
    expect(Math.max(...map.filter((_, i) => onLitRim(i)))).toBeLessThan(Math.abs(responseAt(SCENE, 'across', SPOTS.shadow.x, SPOTS.shadow.y)))
  })
})
