// Draws one camera's picture from the same numbers the matcher uses. Picture colors are data, not UI colors.
import type { ReactNode, PointerEvent } from 'react'
import { cameraX, F, H, mugRect, PLAIN_GRAY, project, STRIPES, W, WALL_GRAY, WALL_Z, type Paint, type Side } from '../logic/stereo'

const gray = (g: number) => `rgb(${g},${g},${g})`
type Disc = { x: number; y: number; r: number }

function Clock({ at, cam }: { at: Disc; cam: number }) {
  const { u, v } = project(at.x, at.y, WALL_Z, cam)
  const r = (F * at.r) / WALL_Z
  return (
    <g stroke="#222" strokeLinecap="round">
      <circle cx={u} cy={v} r={r} fill="#fff" strokeWidth={r * 0.18} />
      <path d={`M${u} ${v - r * 0.65}V${v}L${u + r * 0.5} ${v + r * 0.2}`} fill="none" strokeWidth={r * 0.16} />
    </g>
  )
}

function Star({ at, cam }: { at: Disc; cam: number }) {
  const { u, v } = project(at.x, at.y, WALL_Z, cam)
  const r = (F * at.r) / WALL_Z
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5
    const k = i % 2 ? r * 0.45 : r
    return `${u + k * Math.sin(a)},${v - k * Math.cos(a)}`
  })
  return <polygon points={points.join(' ')} fill="#f2b705" stroke="#6b4e00" strokeWidth="1" />
}

function Mug({ x, z, cam, paint }: { x: number; z: number; cam: number; paint: Paint }) {
  const { u, v, w, h } = mugRect(x, z, cam)
  return (
    <g>
      <path d={`M${u + w - 1} ${v + h * 0.24}c${w * 0.36} 0 ${w * 0.36} ${h * 0.46} 0 ${h * 0.46}`} fill="none" stroke={gray(paint === 'plain' ? PLAIN_GRAY : 70)} strokeWidth={w * 0.11} />
      {paint === 'plain' ? (
        <rect x={u} y={v} width={w} height={h} fill={gray(PLAIN_GRAY)} />
      ) : (
        STRIPES.map(([start, g], i) => <rect key={start} x={u + start * w} y={v} width={((STRIPES[i + 1]?.[0] ?? 1) - start) * w} height={h} fill={gray(g)} />)
      )}
      <ellipse cx={u + w / 2} cy={v} rx={w / 2} ry={h * 0.09} fill="#4a3426" stroke="#eee" strokeWidth={w * 0.035} />
    </g>
  )
}

export function Picture({
  side, gap, mug, paint, clock, star, label, onPick, children,
}: {
  side: Side
  gap: number
  mug: { x: number; z: number }
  paint: Paint
  clock: Disc
  star?: Disc
  label: string
  onPick?: (u: number) => void
  children?: ReactNode
}) {
  const cam = cameraX(side, gap)
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    onPick?.(((e.clientX - r.left) / r.width) * W)
  }
  return (
    <figure className="l7-view">
      <figcaption>{side === 'left' ? 'Left camera' : 'Right camera'}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-testid={`view-${side}`} onClick={onPick ? pick : undefined} className={onPick ? 'l7-pickable' : undefined}>
        <rect width={W} height={H} fill={gray(WALL_GRAY)} />
        {star && <Star at={star} cam={cam} />}
        <Clock at={clock} cam={cam} />
        <Mug x={mug.x} z={mug.z} cam={cam} paint={paint} />
        {children}
      </svg>
    </figure>
  )
}
