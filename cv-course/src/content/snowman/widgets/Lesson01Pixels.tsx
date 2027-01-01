import type { MouseEvent, ReactNode } from 'react'

/** A square picture, `n` squares each way. `fill` colors are the picture data, so they ignore the theme. */
export function Squares({ fill, n, label, onPick, children }: { fill: string[]; n: number; label: string; onPick?: (col: number, row: number) => void; children?: ReactNode }) {
  const paths = new Map<string, string>()
  fill.forEach((f, i) => paths.set(f, `${paths.get(f) ?? ''}M${i % n} ${Math.floor(i / n)}h1v1h-1z`))
  const click = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const at = (v: number) => Math.min(n - 1, Math.max(0, Math.floor(v * n) || 0))
    onPick?.(at((e.clientX - r.left) / r.width), at((e.clientY - r.top) / r.height))
  }
  return (
    <svg className="l01-pic" viewBox={`0 0 ${n} ${n}`} role="img" aria-label={label} shapeRendering="crispEdges" onClick={onPick && click}>
      {[...paths].map(([f, d]) => (
        <path key={f} d={d} fill={f} />
      ))}
      {children}
    </svg>
  )
}

/** The outline of the chosen squares: a light line under a dark one, to show on any picture. */
export function Marker({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g fill="none" pointerEvents="none">
      <rect className="l01-halo" x={x} y={y} width={size} height={size} />
      <rect className="l01-mark" x={x} y={y} width={size} height={size} />
    </g>
  )
}
