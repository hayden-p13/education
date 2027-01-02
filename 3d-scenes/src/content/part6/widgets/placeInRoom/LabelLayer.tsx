import type { Placed } from './labels'

export function Labels({ placed, size, hot }: { placed: Placed[]; size: number; hot: (id: string) => boolean }) {
  return (
    <g className="labels" aria-hidden="true">
      {placed.map((l) => l.leader && <line key={l.id} className={`leader${hot(l.id) ? ' hot' : ''}`} x1={l.leader[0]} y1={l.leader[1]} x2={l.leader[2]} y2={l.leader[3]} />)}
      {placed.map((l) => (
        <text key={l.id} data-label={l.id} className={`t label mid${hot(l.id) ? ' t-heat' : ''}`} style={{ fontSize: size }} x={l.x} y={l.y + size * 0.34}>
          {l.text}
        </text>
      ))}
    </g>
  )
}
