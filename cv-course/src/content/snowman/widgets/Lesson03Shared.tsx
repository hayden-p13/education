// The drawing pad and the score bars used by both plays of lesson 03.
import type { PointerEvent, ReactNode, KeyboardEvent } from 'react'
import { useState } from 'react'
import { squares } from '../logic/spotterView'
import { NAMES, SIZE, type Grid, type Name, type Scores } from '../logic/spotters'

/**
 * A square drawing you can act on with a mouse, a finger or the arrow keys.
 * `onSquare` gets the square pointed at; `onMove` says whether a drag is still going on.
 */
export function Pad({
  grid,
  label,
  onSquare,
  onKey,
  cursor,
  children,
}: {
  grid: Grid
  label: string
  onSquare: (x: number, y: number, drag: { from: [number, number] | null }) => void
  onKey: (e: KeyboardEvent) => void
  cursor?: [number, number]
  children?: ReactNode
}) {
  const [last, setLast] = useState<[number, number] | null>(null)
  const at = (e: PointerEvent): [number, number] => {
    const r = e.currentTarget.querySelector('svg')!.getBoundingClientRect()
    const to = (v: number) => Math.min(SIZE - 1, Math.max(0, Math.floor(v * SIZE)))
    return [to((e.clientX - r.left) / r.width), to((e.clientY - r.top) / r.height)]
  }
  return (
    <div
      className="l3-pad"
      tabIndex={0}
      role="application"
      aria-label={label}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        e.preventDefault()
        e.currentTarget.focus()
        e.currentTarget.setPointerCapture?.(e.pointerId)
        const p = at(e)
        setLast(p)
        onSquare(p[0], p[1], { from: null })
      }}
      onPointerMove={(e) => {
        if (!last || !e.currentTarget.hasPointerCapture?.(e.pointerId)) return
        const p = at(e)
        setLast(p)
        onSquare(p[0], p[1], { from: last })
      }}
      onPointerUp={() => setLast(null)}
      onPointerCancel={() => setLast(null)}
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        <rect className="l3-paper" width={SIZE} height={SIZE} />
        <path className="l3-ink" d={squares(grid)} />
        {children}
        {cursor && <rect className="l3-cursor" x={cursor[0]} y={cursor[1]} width={1} height={1} />}
      </svg>
    </div>
  )
}

/** One bar per name, out of 10. `before` marks where a bar stood with nothing hidden. */
export function ScoreBars({ scores, pick, before }: { scores: Scores; pick: Name | null; before?: Scores }) {
  return (
    <ul className="l3-bars">
      {NAMES.map((n) => (
        <li key={n} className={n === pick ? 'l3-top' : undefined}>
          <span className="l3-name">{n}</span>
          <span className="l3-track" aria-hidden="true">
            <span className="l3-fill" style={{ width: `${scores[n] * 10}%` }} />
            {before && before[n] !== scores[n] && <span className="l3-before" style={{ left: `${before[n] * 10}%` }} />}
          </span>
          <b data-testid={`score-${n}`}>{scores[n]}</b>
        </li>
      ))}
    </ul>
  )
}
