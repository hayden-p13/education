// The drawing both plays share: dots, lines and labels, measured to the width it is given.
import type { ReactNode } from 'react'
import { MAP_WORDS } from '../logic/mapData'
import { kindOf } from '../logic/mapKinds'
import { FONT, placeLabels, toScreen, type Ask, type Pt, type Size } from '../logic/mapLayout'
import { MapMark } from './MapMark'

export function MapCanvas({
  size,
  labels,
  lit = [],
  lines = [],
  onPoint,
  label,
  colored = false,
  spot = null,
  children,
}: {
  size: Size
  /** in order of importance */
  labels: Ask[]
  /** map words drawn as highlighted dots */
  lit?: number[]
  lines?: [Pt, Pt][]
  onPoint: (p: Pt) => void
  label: string
  /** draw each dot in its kind's color and shape */
  colored?: boolean
  /** show only this kind at full strength */
  spot?: string | null
  children?: ReactNode
}) {
  const placed = placeLabels(labels, size, [...lit.map((i) => toScreen(MAP_WORDS[i], size)), ...labels.map((l) => l.at)])
  return (
    <div className="map-stage" style={{ height: size.height }}>
      <svg
        width={size.width}
        height={size.height}
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="img"
        aria-label={label}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          onPoint({ x: e.clientX - r.left, y: e.clientY - r.top })
        }}
      >
        {lines.map(([a, b], i) => (
          <line key={i} className="map-link" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        ))}
        {MAP_WORDS.map((w, i) => {
          const p = toScreen(w, size)
          const on = lit.includes(i)
          if (!colored) return <circle key={w.w} className={on ? 'map-dot lit' : 'map-dot'} cx={p.x} cy={p.y} r={on ? 4 : 2.5} />
          const kind = kindOf(w.g)
          const faded = spot !== null && spot !== kind.id && !on
          return <MapMark key={w.w} shape={kind.shape} x={p.x} y={p.y} r={on ? 5.5 : 3.6} className={`map-dot kind ${kind.id}${on ? ' lit' : ''}${faded ? ' faded' : ''}`} />
        })}
        {placed.map((l) => (
          <g key={l.key} className={`map-label ${l.key.split(':')[0]}${l.key.startsWith('kind:') ? ` ${kindOf(MAP_WORDS[Number(l.key.split(':')[1])].g).id}` : ''}`}>
            {l.tied && <line x1={l.at.x} y1={l.at.y} x2={l.x + l.w / 2} y2={l.y + l.h / 2} />}
            <rect x={l.x} y={l.y} width={l.w} height={l.h} rx={4} />
            <text x={l.x + l.w / 2} y={l.y + l.h / 2} fontSize={FONT}>
              {l.text}
            </text>
          </g>
        ))}
      </svg>
      {children}
    </div>
  )
}
