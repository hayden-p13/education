import { useRef, type KeyboardEvent } from 'react'
import { aabb, footprint, type Vec2 } from './geometry'
import { DOOR, ROOM, type Item, type Walk } from './scene'
import { Labels } from './LabelLayer'
import { edges, placeLabels, type R, type Seg, type Want } from './labels'
import type { Look } from './Room3D'

const PAD = 0.36
const SIZE = 17
const VW = ROOM.x1 + 2 * PAD
const VH = ROOM.z1 + 2 * PAD
const X = (x: number) => (x + PAD) * 100
const Z = (z: number) => (z + PAD) * 100

export type Handle = { item: Item; onMove: (x: number, z: number) => void }

export function PlanView({ items, fresh, look, walks, handles }: { items: Item[]; fresh?: Item; look: Look; walks: Walk[]; handles: Handle[] }) {
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; px: number; py: number; x: number; z: number } | null>(null)
  // Snap to centimetres and keep the centre inside the room.
  const clamp = (v: number, hi: number) => Math.round(Math.max(0, Math.min(hi, v)) * 100) / 100
  const move = (h: Handle, x: number, z: number) => h.onMove(clamp(x, ROOM.x1), clamp(z, ROOM.z1))
  const key = (h: Handle) => (e: KeyboardEvent) => {
    const d = e.shiftKey ? 0.2 : 0.05
    const step: Record<string, Vec2> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }
    const s = step[e.key]
    if (!s) return
    e.preventDefault()
    move(h, h.item.box.x + s[0], h.item.box.z + s[1])
  }
  const poly = (i: Item) => footprint(i.box).map(([x, z]) => `${X(x)},${Z(z)}`).join(' ')

  // Labels stay off outlines, walking paths and the other things in the room.
  const corners = (i: Item) => footprint(i.box).map(([x, z]): [number, number] => [X(x), Z(z)])
  const rectOf = (i: Item): R => {
    const r = aabb(i.box)
    return { x0: X(r.x0), x1: X(r.x1), y0: Z(r.z0), y1: Z(r.z1) }
  }
  const all = [...items, ...(fresh ? [fresh] : [])]
  const segs: Seg[] = [
    ...all.flatMap((i) => edges(corners(i))),
    ...walks.flatMap((w) => (w.path ?? []).slice(1).map((p, k): Seg => [X(w.path![k][0]), Z(w.path![k][1]), X(p[0]), Z(p[1])])),
    [X(DOOR.x0), Z(DOOR.z0), X(DOOR.x1), Z(DOOR.z1)],
  ]
  const avoid = (own: string) => all.filter((i) => i.id !== own && i.id !== 'rug').map(rectOf)
  const named = [...(fresh ? [fresh] : []), ...items.filter((i) => ['desk', 'sofa', 'bed'].includes(i.id))]
  const wants: Want[] = named.map((i) => {
    const r = rectOf(i)
    const mid: [number, number] = [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2]
    return { id: i === fresh ? 'new' : i.id, text: i.name, at: i === fresh && i.id === 'rug' ? [mid[0], r.y1 - 20] : mid, avoid: avoid(i.id) }
  })
  wants.push({ id: 'door', text: 'door', at: [X((DOOR.x0 + DOOR.x1) / 2), Z(DOOR.z0) - 14] })
  const crosses = walks.filter((w) => !w.path).map((w): R => ({ x0: X(w.goal[0]) - 13, x1: X(w.goal[0]) + 13, y0: Z(w.goal[1]) - 13, y1: Z(w.goal[1]) + 13 }))
  const placed = placeLabels(wants, VW * 100, VH * 100, SIZE, segs, [{ x0: 0, y0: 0, x1: 96, y1: 24 }, { x0: 0, y0: 0, x1: 22, y1: 102 }, ...crosses])

  return (
    <div className="plan" ref={box}>
      <svg viewBox={`0 0 ${VW * 100} ${VH * 100}`} role="img" aria-label="Plan view of the room from above, with walking paths from the door">
        <rect className="floor" x={X(0)} y={Z(0)} width={ROOM.x1 * 100} height={ROOM.z1 * 100} />
        <line className="door" data-clear x1={X(DOOR.x0)} x2={X(DOOR.x1)} y1={Z(DOOR.z0)} y2={Z(DOOR.z1)} />
        <g className="axes" aria-hidden="true">
          <path d="M10,14h62M10,14v62" />
          <text className="t label" data-axis x="80" y="20">x</text>
          <text className="t label mid" data-axis x="10" y="96">z</text>
        </g>
        {items.map((i) => (
          <polygon key={i.id} data-item={i.id} data-clear className={`foot t-${i.parts[0].tint === 'new' ? 'new' : i.id}`} points={poly(i)} />
        ))}
        {walks.map((w) =>
          w.path ? (
            <polyline key={w.to} className="path" data-clear data-path={w.to} points={w.path.map(([x, z]) => `${X(x)},${Z(z)}`).join(' ')} />
          ) : (
            <g key={w.to} className="noway" data-noway={w.to}>
              <path d={`M${X(w.goal[0]) - 11},${Z(w.goal[1]) - 11}l22,22m0,-22l-22,22`} />
            </g>
          ),
        )}
        {fresh && <polygon data-item="new" data-clear className={`foot new look-${look}`} points={poly(fresh)} />}
        <Labels placed={placed} size={SIZE} hot={(id) => id === 'new'} />
      </svg>
      {handles.map((h) => {
        const r = aabb(h.item.box)
        return (
          <button
            key={h.item.id}
            type="button"
            className="handle"
            data-handle={h.item.id}
            data-x={h.item.box.x.toFixed(2)}
            data-z={h.item.box.z.toFixed(2)}
            aria-label={`Move the ${h.item.name}. At x ${h.item.box.x.toFixed(2)}, z ${h.item.box.z.toFixed(2)} metres. Arrow keys move it, with Shift for bigger steps.`}
            style={{
              left: `${((h.item.box.x + PAD) / VW) * 100}%`,
              top: `${((h.item.box.z + PAD) / VH) * 100}%`,
              width: `${((r.x1 - r.x0) / VW) * 100}%`,
              height: `${((r.z1 - r.z0) / VH) * 100}%`,
            }}
            onPointerDown={(e) => {
              drag.current = { id: h.item.id, px: e.clientX, py: e.clientY, x: h.item.box.x, z: h.item.box.z }
              e.currentTarget.setPointerCapture?.(e.pointerId)
            }}
            onPointerMove={(e) => {
              const d = drag.current
              if (d?.id !== h.item.id) return
              const pxPerM = box.current!.getBoundingClientRect().width / VW
              move(h, d.x + (e.clientX - d.px) / pxPerM, d.z + (e.clientY - d.py) / pxPerM)
            }}
            onPointerUp={() => { drag.current = null }}
            onPointerCancel={() => { drag.current = null }}
            onKeyDown={key(h)}
          />
        )
      })}
    </div>
  )
}
