// The lesson's claims, checked against the toy.
import { describe, expect, it } from 'vitest'
import { drawing } from './spotterDrawings'
import { HIDING, type HidingId } from './spotterSpots'
import { cover, emptyGrid, look, STENCILS, responseAt, stroke } from './spotters'

const scores = (id: Parameters<typeof drawing>[0]) => look(drawing(id)).scores
const hidden = (id: HidingId, label: string) => {
  const s = HIDING[id].spots.find((x) => x.label === label)!
  return look(cover(drawing(id), s.x, s.y)).scores
}

describe('the chain of spotters', () => {
  it('has a level stencil that answers a level line and not an upright one', () => {
    const flat = STENCILS[0]
    expect(responseAt(stroke(emptyGrid(), 0, 5, 10, 5), flat, 5, 5)).toBe(6)
    expect(responseAt(stroke(emptyGrid(), 5, 0, 5, 10), flat, 5, 5)).toBe(0)
  })
  it('names the three things on its list', () => {
    for (const id of ['cat', 'house', 'fish'] as const) {
      expect(look(drawing(id)).pick).toBe(id)
      expect(scores(id)[id]).toBe(10)
    }
  })
  it('gives things off the list a listed name, with a high score', () => {
    expect(look(drawing('giraffe')).pick).toBe('cat')
    expect(scores('giraffe').cat).toBe(7)
    expect(look(drawing('mug')).pick).toBe('house')
    expect(scores('mug').house).toBeGreaterThanOrEqual(6)
  })
  it('picks nothing for a blank page', () => {
    expect(look(emptyGrid()).pick).toBeNull()
  })
  it('loses cat points when an ear, an eye or one side of whiskers is hidden, but not the mouth and chin', () => {
    for (const part of ['An ear', 'An eye', 'Some whiskers']) expect(hidden('cat', part).cat, part).toBeLessThan(scores('cat').cat)
    expect(hidden('cat', 'Mouth and chin').cat).toBe(scores('cat').cat)
  })
  it('scores the giraffe as a cat through its ears and spots, not its neck or legs', () => {
    const parts = look(drawing('giraffe')).parts
    expect(parts.tips).toHaveLength(2)
    expect(parts.eyePair).toEqual([{ x: 4, y: 14 }, { x: 9, y: 14 }])
    expect(hidden('giraffe', 'The long neck').cat).toBe(7)
    expect(hidden('giraffe', 'The legs').cat).toBe(7)
    expect(hidden('giraffe', 'An ear').cat).toBe(5)
    expect(hidden('giraffe', 'A spot').cat).toBe(4)
  })
})
