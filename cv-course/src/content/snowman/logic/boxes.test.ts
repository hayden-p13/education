import { describe, expect, it } from 'vitest'
import { iou } from '../../../components/geom'
import { boxFromCorners, CANS, cleanUp, countAt, DETECTIONS, HIDDEN_CAN, LIMIT, MUG_BOX, MUG_TRIES, MUG_VIEW, nudgeBox, overlapPercent, type Box } from './boxes'

const settings = Array.from({ length: (LIMIT.max - LIMIT.min) / LIMIT.step + 1 }, (_, i) => LIMIT.min + i * LIMIT.step)
const tried = (label: string) => overlapPercent(MUG_TRIES.find((t) => t.label === label)!.box, MUG_BOX)

describe('the mug', () => {
  it('measures overlap from 0 (apart) to 100 (identical)', () => {
    expect(overlapPercent(MUG_BOX, MUG_BOX)).toBe(100)
    expect(overlapPercent([0, 0, 10, 10], MUG_BOX)).toBe(0)
  })
  it('gives the preset boxes what the text says: snug is high, much too big is low although it holds the whole mug', () => {
    expect(tried('A snug box')).toBeGreaterThan(85)
    const big = MUG_TRIES.find((t) => t.label === 'Much too big')!.box
    expect(big[0] < MUG_BOX[0] && big[1] < MUG_BOX[1] && big[2] > MUG_BOX[2] && big[3] > MUG_BOX[3]).toBe(true)
    expect(tried('Much too big')).toBeLessThan(50)
    expect(tried('Handle left out')).toBeGreaterThan(50)
    expect(tried('Slid to one side')).toBeLessThan(50)
  })
  it('keeps dragged and nudged boxes inside the picture', () => {
    expect(boxFromCorners(500, -5, 20, 30)).toEqual([20, 0, MUG_VIEW.w, 30])
    expect(nudgeBox([0, 0, 50, 50], -10, 5, false)).toEqual([0, 5, 50, 55])
    expect(nudgeBox([0, 0, 50, 50], 10, -100, true)).toEqual([0, 0, 60, 10])
  })
})

describe('the shelf', () => {
  it('has eight cans, each with more than one box', () => {
    expect(CANS).toHaveLength(8)
    CANS.forEach((_, c) => expect(DETECTIONS.filter((d) => d.can === c).length).toBeGreaterThan(1))
  })
  it('has boxes of neighboring cans that really overlap', () => {
    const main = CANS.map((_, c) => DETECTIONS.find((d) => d.can === c)!.box)
    const pairs = main.flatMap((a, i) => main.slice(i + 1).map((b) => iou(a, b))).filter((v) => v > 0)
    expect(pairs.length).toBeGreaterThanOrEqual(4)
  })
  it('keeps every box that is far enough from the better ones', () => {
    const boxes: { box: Box; score: number }[] = [
      { box: [0, 0, 10, 10], score: 2 },
      { box: [0, 0, 10, 10], score: 9 },
      { box: [20, 0, 30, 10], score: 1 },
    ]
    expect(cleanUp(boxes, 50)).toEqual([1, 2])
  })
  it('swallows neighbors and undercounts when a little overlap is enough', () => {
    for (const t of [5, 10]) {
      const r = countAt(t)
      expect(r.count).toBeLessThan(CANS.length)
      expect(r.missed.length).toBeGreaterThan(1)
      expect(r.doubled).toEqual([])
    }
  })
  it('keeps every double box and overcounts when only nearly total overlap counts', () => {
    const r = countAt(LIMIT.max)
    expect(r.count).toBe(DETECTIONS.length)
    expect(r.doubled).toHaveLength(CANS.length)
  })
  it('never gives every can exactly one box, at any setting from 1 to 100', () => {
    for (let t = 1; t <= 100; t++) {
      const r = countAt(t)
      expect(r.missed.length + r.doubled.length, `limit ${t}`).toBeGreaterThan(0)
    }
  })
  it('shows the right number for the wrong reason at one slider setting', () => {
    const lucky = settings.filter((t) => countAt(t).count === CANS.length)
    expect(lucky).toEqual([40])
    expect(countAt(40).missed).toEqual([HIDDEN_CAN])
    expect(countAt(40).doubled).toHaveLength(1)
  })
  it('never lowers the count as the slider moves right', () => {
    const counts = settings.map((t) => countAt(t).count)
    expect([...counts].sort((a, b) => a - b)).toEqual(counts)
  })
})

describe('the shelf, as described in words', () => {
  it('loses only cans standing further back when a little overlap is enough', () => {
    for (const t of settings) for (const c of countAt(t).missed) expect(CANS[c].y).toBeLessThan(70)
  })
})
