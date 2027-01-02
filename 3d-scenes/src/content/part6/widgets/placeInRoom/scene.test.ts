import { describe, expect, it } from 'vitest'
import { aabb, gapProfile } from './geometry'
import { BED, furniture, GUESSES, newItem, place, runChecks, sofa, surfaceFor, walks, type RequestId, type World } from './scene'
import { paintOrder, project } from './view'

const world: World = { sofa: sofa(), kept: [] }
const ids: RequestId[] = ['rug', 'shelf', 'throw']
const failing = (id: RequestId, b: Parameters<typeof newItem>[1], w = world) => runChecks(newItem(id, b), w, surfaceFor(id, w)).filter((c) => !c.pass).map((c) => c.id)

describe('solver', () => {
  it('passes all checks for all three requests', () => {
    for (const id of ids) expect(failing(id, place(id, world).box), id).toEqual([])
  })
  it('puts the carpet in the middle of the bed, 50 cm past its foot', () => {
    const b = place('rug', world).box
    expect([b.x, b.y, b.w, b.d]).toEqual([2.1, 0, 2.2, 1.6])
    expect(aabb(b).z1).toBeCloseTo(2.5) // bed foot at z 2.0, plus 0.5
  })
  it('puts the shelf at the back edge of the desk, clear of the monitor', () => {
    const b = place('shelf', world).box
    expect(b.x).toBeCloseTo(4.09) // desk back 4.2 - half of 0.22
    expect(b.z).toBeCloseTo(1.75) // desk end 1.5 + half of 0.5
    expect(b.y).toBe(0.75)
  })
  it('draws sizes 1/scale too big, and small errors slip past the checks', () => {
    expect(place('rug', world, 0.8).box.w).toBeCloseTo(2.75)
    expect(failing('rug', place('rug', world, 0.8).box)).toEqual([])
    expect(failing('rug', place('rug', world, 0.5).box)).toContain('fits') // 4.4 m in a 4.2 m room
    expect(place('shelf', world, 0.7).found).toBe(false)
    expect(failing('shelf', place('shelf', world, 0.7).box).length).toBeGreaterThan(0)
  })
})

describe('every scripted guess fails for the reason shown', () => {
  const expected = {
    rug: [['supported', 'collides'], ['fits']], // floating through the bed; through the wall
    shelf: [['collides'], ['fits']], // in the monitor; over the edge
    throw: [['supported', 'collides'], ['fits']], // sunk; off the front
  }
  for (const id of ids)
    GUESSES[id].forEach((g, i) =>
      it(`${id}: ${g.says}`, () => expect(failing(id, g.box)).toEqual(expected[id][i])),
    )
  it('names what was hit', () => {
    const c = runChecks(newItem('shelf', GUESSES.shelf[0].box), world, surfaceFor('shelf', world))
    expect(c.find((x) => x.id === 'collides')!.detail).toContain('monitor')
    expect(runChecks(newItem('rug', GUESSES.rug[0].box), world, surfaceFor('rug', world)).find((x) => x.id === 'collides')!.detail).toContain('bed')
  })
})

describe('walkway and drags', () => {
  it('reaches desk, bed and sofa in the furnished room', () => {
    expect(walks(furniture(world), world.sofa).every((w) => w.path)).toBe(true)
  })
  it('is blocked when the sofa is dragged in front of the desk', () => {
    const w: World = { sofa: sofa([3.1, 2.1]), kept: [] }
    const checks = runChecks(w.sofa, w)
    expect(checks.find((c) => c.id === 'walkway')!.pass).toBe(false)
  })
  it('fails only the walkway with the sofa beside the foot of the bed', () => {
    const w: World = { sofa: sofa([0.81, 2.4]), kept: [] }
    const bad = runChecks(w.sofa, w).filter((c) => !c.pass)
    expect(bad.map((c) => c.id)).toEqual(['walkway'])
    expect(bad[0].detail).toBe('no 60 cm path from the door to the bed')
  })
  it('fails support when the shelf is moved off the desk', () => {
    const b = place('shelf', world).box
    expect(failing('shelf', { ...b, x: 3.2 })).toContain('supported')
  })
  it('fails when the sofa is dragged into the bed', () => {
    const w: World = { sofa: sofa([1.5, 1.1]), kept: [] }
    expect(runChecks(w.sofa, w).find((c) => c.id === 'collides')!.detail).toContain(BED.name)
  })
})

describe('the blanket', () => {
  it('passes the box checks yet hangs 38 cm over the seat and 18 cm over the arm', () => {
    const b = place('throw', world).box
    const gaps = gapProfile(b, world.sofa.parts, world.sofa.box.x).map((g) => g.gap)
    expect(gaps).toEqual([0.18, 0.38]) // arm end first (smaller z)
  })
})

describe('view', () => {
  it('looks from the front: x to the right, up is up, the back wall (z = 0) higher on screen', () => {
    const v = { az: 0, el: Math.PI / 4 }
    expect(project(v, 3.1, 0, 1.8)[0]).toBeCloseTo(1)
    expect(project(v, 2.1, 1, 1.8)[1]).toBeLessThan(0)
    expect(project(v, 2.1, 0, 0.8)[1]).toBeLessThan(0)
  })
  it('paints what is under, and behind, first', () => {
    const order = paintOrder(newItem('shelf', place('shelf', world).box).parts, { az: 0.2, el: 0.7 })
    expect(order[0].y).toBe(0.75)
    expect(order[order.length - 1].y + order[order.length - 1].h).toBeCloseTo(1.2)
  })
})
