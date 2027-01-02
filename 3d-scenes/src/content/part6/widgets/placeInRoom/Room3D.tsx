import { useRef } from 'react'
import { aabb, footprint, type Box, type Vec2 } from './geometry'
import { DOOR, ROOM, type Item } from './scene'
import { Labels } from './LabelLayer'
import { edges, placeLabels, type R, type Seg, type Want } from './labels'
import { CENTRE, paintOrder, project, toCamera, type View } from './view'

export type Look = 'ghost' | 'bad' | 'solid'

const W = 520
const H = 350
const SIZE = 17
const PX = 92
const EL = (46 * Math.PI) / 180
export const MAX_TURN = 70
/** A flat new object's air underneath: a point of it, and how far down the nearest thing is. */
export type Gap = { x: number; y: number; z: number; air: number }

export function Room3D({ items, fresh, look, target, turn, onTurn, gaps = [], through = 0 }: {
  items: Item[]
  fresh?: Item
  look: Look
  target?: string
  turn: number
  onTurn: (deg: number) => void
  gaps?: Gap[]
  /** centimetres the new object sticks out past the right wall */
  through?: number
}) {
  const view: View = { az: (turn * Math.PI) / 180, el: EL }
  const xy = (x: number, y: number, z: number): [number, number] => {
    const [u, v] = project(view, x, y, z)
    return [W / 2 + u * PX, H / 2 + 32 + v * PX]
  }
  const p = (x: number, y: number, z: number) => xy(x, y, z).map((n) => n.toFixed(1)).join(',')
  const pts = (list: [number, number, number][]) => list.map((q) => p(...q)).join(' ')
  const cam = toCamera(view)
  const { x0, x1, z0, z1 } = ROOM
  const wallH = 1.25
  // A wall is drawn only when the camera looks at its inner side.
  const walls = [
    { n: [0, 1], a: [x0, z0], b: [x1, z0] }, // back
    { n: [1, 0], a: [x0, z0], b: [x0, z1] }, // left
    { n: [-1, 0], a: [x1, z0], b: [x1, z1] }, // right
    { n: [0, -1], a: [x0, z1], b: [x1, z1] }, // door side
  ].filter((w) => w.n[0] * cam[0] + w.n[1] * cam[1] > 0.02)

  const faces = (b: Box, cls: string, key: string, of: string) => {
    const c = footprint(b)
    const top = b.y + b.h
    const sides = [0, 1, 2, 3].flatMap((i) => {
      const a = c[i]
      const d = c[(i + 1) % 4]
      // footprint corners run clockwise seen from above (x right, z down), so this points outwards
      const n: Vec2 = [d[1] - a[1], a[0] - d[0]]
      const len = Math.hypot(...n) || 1
      const facing = (n[0] * cam[0] + n[1] * cam[1]) / len
      if (facing <= 0.001) return []
      return [<polygon key={i} className={`face ${Math.abs(n[0]) > Math.abs(n[1]) ? 'sideX' : 'sideY'}`} points={pts([[a[0], b.y, a[1]], [d[0], b.y, d[1]], [d[0], top, d[1]], [a[0], top, a[1]]])} />]
    })
    return (
      <g key={key} className={cls} data-of={of}>
        {sides}
        <polygon className="face top" points={pts(c.map(([x, z]) => [x, top, z]))} />
      </g>
    )
  }

  const parts = [...items, ...(fresh ? [fresh] : [])].flatMap((it) => it.parts.map((q, i) => ({ ...q, item: it, key: `${it.id}-${i}` })))
  const drag = useRef<{ x: number; turn: number } | null>(null)
  const stop = () => { drag.current = null }

  // Air gaps under the new object, and the part of the right wall it pokes through.
  const drops = gaps.map((g) => ({ ...g, from: xy(g.x, g.y, g.z), to: xy(g.x, g.y - g.air, g.z) }))
  const r = fresh && through > 0 ? aabb(fresh.box) : undefined
  const slab: [number, number][] = r ? [xy(x1, 0, r.z0 - 0.2), xy(x1, 0, r.z1 + 0.2), xy(x1, 0.45, r.z1 + 0.2), xy(x1, 0.45, r.z0 - 0.2)] : []

  // Labels go where they hit nothing that matters.
  const rectOf = (b: Box): R => {
    const q = footprint(b).flatMap(([x, z]) => [xy(x, b.y, z), xy(x, b.y + b.h, z)])
    const us = q.map((p) => p[0])
    const vs = q.map((p) => p[1])
    return { x0: Math.min(...us), x1: Math.max(...us), y0: Math.min(...vs), y1: Math.max(...vs) }
  }
  const all = [...items, ...(fresh ? [fresh] : [])]
  const rects = (keep: (i: Item) => boolean) => all.filter(keep).flatMap((i) => i.parts.map(rectOf))
  const lines: Seg[] = [...drops.map((d): Seg => [...d.from, ...d.to]), ...(slab.length ? edges(slab) : [])]
  const wants: Want[] = []
  for (const d of new Map(drops.map((q) => [q.air, q])).values())
    wants.push({ id: `air${Math.round(d.air * 100)}`, text: `${Math.round(d.air * 100)} cm air`, at: [(d.from[0] + d.to[0]) / 2, (d.from[1] + d.to[1]) / 2], avoid: rects(() => true) })
  if (slab.length) wants.push({ id: 'through', text: `${through} cm past the wall`, at: slab[1], avoid: rects((i) => i !== fresh) })
  if (fresh) {
    const onFloor = fresh.id === 'rug'
    wants.push({ id: 'new', text: fresh.name, at: xy(fresh.box.x, fresh.box.y + fresh.box.h, onFloor ? aabb(fresh.box).z1 - 0.25 : fresh.box.z), avoid: rects((i) => !(onFloor && i === fresh)) })
  }
  for (const i of items.filter((q) => ['desk', 'bed', 'sofa'].includes(q.id)))
    wants.push({ id: i.id, text: i.name, at: xy(i.box.x, i.id === 'sofa' ? 0.5 : i.box.y + i.box.h, i.box.z), avoid: rects((q) => q.id !== i.id && q.id !== 'rug') })
  const placed = placeLabels(wants, W, H, SIZE, lines, [{ x0: 0, y0: H - 105, x1: 105, y1: H }])

  return (
    <svg
      className="room3d"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Angled view of a bedroom with a bed, a desk with a monitor and a lamp, and a sofa${fresh ? `, and the new ${fresh.name}` : ''}. The plan view shows the same positions.`}
      data-turn={turn}
      onPointerDown={(e) => { drag.current = { x: e.clientX, turn }; e.currentTarget.setPointerCapture?.(e.pointerId) }}
      onPointerMove={(e) => {
        if (!drag.current) return
        onTurn(Math.round(Math.max(-MAX_TURN, Math.min(MAX_TURN, drag.current.turn - (e.clientX - drag.current.x) * 0.4))))
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <polygon className="floor" points={pts([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]])} />
      {walls.map((w) => (
        <polygon key={w.n.join()} className={`wall ${w.n[0] ? 'sideX' : 'sideY'}`} points={pts([[w.a[0], 0, w.a[1]], [w.b[0], 0, w.b[1]], [w.b[0], wallH, w.b[1]], [w.a[0], wallH, w.a[1]]])} />
      ))}
      <polyline className="door" points={pts([[DOOR.x0, 0, DOOR.z0], [DOOR.x1, 0, DOOR.z1]])} />
      {paintOrder(parts, view).map((q) => {
        const isNew = fresh && q.item.id === fresh.id && q.item === fresh
        return faces(q, `solid-box t-${q.tint}${isNew ? ` new look-${look}` : ''}${q.item.id === target ? ' target' : ''}`, q.key, isNew ? 'new' : q.item.id)
      })}
      {/* keep the new object's outline visible even when furniture hides it */}
      {fresh && <polygon className={`outline look-${look}`} points={pts(footprint(fresh.box).map(([x, z]) => [x, fresh.box.y + fresh.box.h, z]))} />}
      <g className="axes" aria-hidden="true">
        {([['x', 0.55, 0, 0], ['y', 0, 0.55, 0], ['z', 0, 0, 0.55]] as const).map(([name, ax, ay, az]) => {
          const o: [number, number] = [44, H - 44]
          const [du, dv] = project(view, CENTRE.x + ax, ay, CENTRE.z + az)
          return (
            <g key={name}>
              <line x1={o[0]} y1={o[1]} x2={o[0] + du * 60} y2={o[1] + dv * 60} />
              <text className="t label mid" data-axis x={o[0] + du * 82} y={o[1] + dv * 82 + 4}>{name}</text>
            </g>
          )
        })}
      </g>
      {slab.length > 0 && (
        <g className="through" data-through={through}>
          <polygon data-clear points={slab.map((p) => p.join()).join(' ')} />
        </g>
      )}
      {drops.map((d, i) => (
        <g key={i} className="drop" data-drop={Math.round(d.air * 100)}>
          <line data-clear x1={d.from[0]} y1={d.from[1]} x2={d.to[0]} y2={d.to[1]} />
          <circle cx={d.to[0]} cy={d.to[1]} r="3" />
        </g>
      ))}
      <Labels placed={placed} size={SIZE} hot={(id) => id === 'new' || id === 'through' || id.startsWith('air')} />
    </svg>
  )
}
