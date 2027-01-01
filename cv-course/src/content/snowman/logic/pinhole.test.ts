import { describe, expect, it } from 'vitest'
import { blockFaces, coinReading, DISTS, photoOfStack, project, sameBlock, sameTrace, SIZES, stack, STACKS, START, TARGET, trace, type Block } from './pinhole'

const steps = (r: { min: number; max: number; step: number }) => Array.from({ length: (r.max - r.min) / r.step + 1 }, (_, i) => r.min + i * r.step)
const all: Block[] = steps(SIZES).flatMap((size) => steps(DISTS).map((dist) => ({ size, dist })))
const flat = (b: Block) => [...trace(b).front, ...(trace(b).side ?? [])].flat()

describe('lesson 06 pinhole', () => {
  it('halves a length on the window when the distance doubles', () => {
    expect(project([4, 2, 20], 10)).toEqual([2, 1])
    expect(project([4, 2, 40], 10)).toEqual([1, 0.5])
    // the Peek code
    expect([project([4, 0, 20], 10)[0], project([8, 0, 40], 10)[0]]).toEqual([2, 2])
  })
  // "A small block close by and a large block farther away can leave exactly the same tracing."
  it('gives blocks in the same proportion exactly the same tracing, side face included', () => {
    const matches = all.filter((b) => sameTrace(b, TARGET) && !sameBlock(b, TARGET))
    expect(matches.length).toBeGreaterThanOrEqual(8)
    for (const b of matches) flat(b).forEach((v, i) => expect(v).toBeCloseTo(flat(TARGET)[i], 12))
    expect(matches.some((b) => b.size > TARGET.size && b.dist > TARGET.dist)).toBe(true)
    expect(matches.some((b) => b.size < TARGET.size && b.dist < TARGET.dist)).toBe(true)
  })
  // "No other setting matches": a match is only reported when the tracings really coincide.
  it('gives every other block a visibly different tracing', () => {
    for (const b of all.filter((x) => !sameTrace(x, TARGET))) {
      const worst = Math.max(...trace(b).front.flat().map((v, i) => Math.abs(v - trace(TARGET).front.flat()[i])))
      expect(worst, JSON.stringify(b)).toBeGreaterThan(0.005)
    }
  })
  it('starts unmatched, and one slider alone can match it either way', () => {
    expect(sameTrace(START, TARGET)).toBe(false)
    expect(all.some((b) => b.dist === START.dist && sameTrace(b, TARGET))).toBe(true)
    expect(all.some((b) => b.size === START.size && sameTrace(b, TARGET))).toBe(true)
  })
  it('shows the side face only when the eye can see it', () => {
    expect(blockFaces(TARGET).side).not.toBeNull()
    expect(blockFaces({ size: 12, dist: 20 }).side).toBeNull()
  })
  // "All three stacks make the same photo", "the coin says 12 cm", "really narrower", "the taller, the further off".
  it('hides the height of a stack from a camera straight above', () => {
    const tops = STACKS.map((n) => photoOfStack(n))
    for (const t of tops) {
      expect(Math.max(...t)).toBeCloseTo(12, 10)
      expect(t[t.length - 1]).toBeCloseTo(12, 10) // the top one covers the rest
    }
    expect(coinReading(12)).toBeCloseTo(12, 10)
    expect(STACKS.map((n) => Number(stack(n).width.toFixed(1)))).toEqual([11.5, 10.6, 9.6])
  })
})
