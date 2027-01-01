import { describe, expect, it } from 'vitest'
import { applePair, boxOf, GAPS, isIn, liftedMask, NOTHING, PART_IDS, partAt, PARTS, patches, tap } from './masks'
import { id, MH, MW } from './masksPicture'

const share = (mask: Iterable<number>, truth: number[]) => {
  const have = new Set(mask)
  return truth.filter((i) => have.has(i)).length / truth.length
}

describe('the lift-out toy', () => {
  it('has a button spot that taps each part, and nothing for the wall or table', () => {
    for (const p of PART_IDS) expect(partAt(...PARTS[p].spot), p).toBe(p)
    expect(partAt(1, 1)).toBeNull()
    expect(partAt(1, MH - 1)).toBeNull()
    expect(partAt(MW - 1, 2)).toBeNull()
  })
  it('never guesses a part exactly, and always stays inside the picture', () => {
    for (const p of PART_IDS) {
      const { mask, truth } = PARTS[p]
      expect([...mask].sort(), p).not.toEqual([...truth].sort())
      expect(mask.every((i) => i >= 0 && i < MW * MH), p).toBe(true)
      expect(share(mask, truth), p).toBeGreaterThan(0.5)
    }
  })
  it('leaves the leaf behind for the apple, and the handle behind for the mug', () => {
    expect(share(PARTS.apple.mask, PARTS.leaf.truth)).toBeLessThan(0.3)
    expect(share(PARTS.mug.mask, PARTS.handle.truth)).toBeLessThan(0.1)
    expect(share(PARTS.mug.mask, PARTS.coffee.truth)).toBeGreaterThan(0.9)
    expect(share(PARTS.coffee.mask, PARTS.mug.truth)).toBeLessThan(0.1)
  })
  it('cuts the apple’s stem short, takes some shadow and leaves a hole', () => {
    const mask = new Set(PARTS.apple.mask)
    expect(mask.has(id(14, 17))).toBe(false)
    expect(mask.has(id(12, 37))).toBe(true)
    expect(mask.has(id(7, 24))).toBe(false)
    expect(mask.has(id(7, 23)) && mask.has(id(7, 26))).toBe(true)
  })
  it('fills the gap in the handle, holes the glass and breaks its stem', () => {
    expect(PARTS.handle.mask).toContain(id(42, 25))
    expect(PARTS.handle.truth).not.toContain(id(42, 25))
    expect(PARTS.bowl.mask).not.toContain(id(57, 14))
    expect(patches(PARTS.stem.mask)).toBeGreaterThan(2)
  })
  it('adds a missing part, takes a lifted one out, and starts afresh on another thing', () => {
    let lift = tap(NOTHING, 'mug')
    expect(isIn(lift, 'coffee')).toBe(true)
    lift = tap(lift, 'coffee')
    expect(isIn(lift, 'coffee')).toBe(false)
    expect(isIn(lift, 'mug')).toBe(true)
    lift = tap(lift, 'handle')
    expect(isIn(lift, 'handle')).toBe(true)
    lift = tap(lift, 'coffee')
    expect(isIn(lift, 'coffee')).toBe(true)
    expect(tap(lift, 'apple')).toEqual({ thing: 'apple', added: ['apple'], removed: [] })
    expect(tap(tap(NOTHING, 'apple'), 'apple')).toEqual(NOTHING)
    lift = tap(tap(NOTHING, 'coffee'), 'mug')
    expect(liftedMask(lift).size).toBeGreaterThan(PARTS.coffee.mask.length)
  })
  it('always has a box holding more pixels than the mask', () => {
    for (const p of PART_IDS) expect(boxOf(PARTS[p].mask).size, p).toBeGreaterThan(PARTS[p].mask.length)
  })
})

describe('the two apples', () => {
  const gaps = Array.from({ length: GAPS.max - GAPS.min + 1 }, (_, k) => GAPS.min + k)
  it('counts two patches apart and one patch touching or overlapping', () => {
    for (const gap of gaps) {
      const { first, second } = applePair(gap)
      expect(patches([...first, ...second]), `gap ${gap}`).toBe(gap > 0 ? 2 : 1)
    }
  })
  it('gives the apple behind fewer pixels once they overlap, and no pixel to both', () => {
    const whole = applePair(GAPS.max)
    expect(whole.first).toHaveLength(whole.second.length)
    for (const gap of gaps) {
      const { first, second } = applePair(gap)
      expect(second.some((i) => first.includes(i)), `gap ${gap}`).toBe(false)
    }
    expect(applePair(GAPS.min).second.length).toBeLessThan(applePair(GAPS.min).first.length - 40)
  })
})
