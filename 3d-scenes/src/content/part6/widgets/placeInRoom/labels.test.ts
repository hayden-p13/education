import { describe, expect, it } from 'vitest'
import { hitsRect, hitsSeg, placeLabels, textBox } from './labels'

describe('label placement', () => {
  const r = { x0: 0, y0: 0, x1: 10, y1: 10 }
  it('knows when a segment crosses a box', () => {
    expect(hitsSeg(r, [-5, 5, 15, 5])).toBe(true)
    expect(hitsSeg(r, [-5, 15, 15, 15])).toBe(false)
    expect(hitsSeg(r, [12, -5, 12, 15])).toBe(false)
    expect(hitsSeg(r, [8, -5, 15, 2])).toBe(false) // passes the corner
  })
  it('keeps labels off each other, off lines, off boxes and inside the drawing', () => {
    const avoid = { x0: 80, y0: 0, x1: 100, y1: 200 }
    const out = placeLabels([{ id: 'a', text: 'carpet', at: [100, 100] }, { id: 'b', text: 'desk', at: [100, 100], avoid: [avoid] }], 300, 200, 10, [[0, 100, 300, 100]])
    expect(out).toHaveLength(2)
    expect(hitsRect(out[0].box, out[1].box)).toBe(false)
    expect(hitsRect(out[1].box, avoid)).toBe(false)
    for (const l of out) expect(hitsSeg(l.box, [0, 100, 300, 100])).toBe(false)
    expect(placeLabels([{ id: 'c', text: 'x', at: [0, 0] }], 300, 200, 10)[0].box.x0).toBeGreaterThanOrEqual(1)
  })
  it('leaves out a label that has nowhere to go', () => {
    expect(placeLabels([{ id: 'a', text: 'too long for this', at: [5, 5] }], 20, 20, 10)).toEqual([])
    expect(textBox('ab', [0, 0], 10).x1).toBe(9)
  })
})
