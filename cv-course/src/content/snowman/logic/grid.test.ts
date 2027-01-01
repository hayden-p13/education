import { describe, expect, it } from 'vitest'
import { appleGray, applePhoto, brighten, DETAIL, HEART, MAX_BRIGHTNESS, SPOT_APPLE, SPOT_LEAF, TINY } from './grid'
import { grayOf } from './scene'

describe('the tiny picture', () => {
  it('has one number per square, all from 0 to 100', () => {
    expect(HEART).toHaveLength(TINY * TINY)
    for (const v of HEART) expect(v >= 0 && v <= 100).toBe(true)
  })
})

describe('the apple', () => {
  it('has as many numbers as squares at every level of detail', () => {
    for (const n of DETAIL) expect(appleGray(n)).toHaveLength(n * n)
  })
  it('changes every number when the brightness changes, so no square is clipped', () => {
    for (const n of DETAIL) {
      const img = appleGray(n)
      for (const add of [-MAX_BRIGHTNESS, MAX_BRIGHTNESS]) expect(brighten(img, add).every((v, i) => v === img[i] + add)).toBe(true)
    }
  })
  it('gives apple and leaf nearly the same single number and very different color numbers', () => {
    const photo = applePhoto(32)
    const apple = photo[SPOT_APPLE]
    const leaf = photo[SPOT_LEAF]
    expect(Math.abs(grayOf(apple) - grayOf(leaf))).toBeLessThanOrEqual(3)
    expect(apple[0] - leaf[0]).toBeGreaterThan(100)
    expect(leaf[1] - apple[1]).toBeGreaterThan(50)
  })
})
