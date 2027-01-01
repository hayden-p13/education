import type { PointerEvent, ReactNode } from 'react'
import { area, MH, MW } from '../logic/masksPicture'
import type { Rgb } from '../logic/scene'

const GRID = Array.from({ length: MW - 1 }, (_, x) => `M${x + 1} 0v${MH}`).join('') + Array.from({ length: MH - 1 }, (_, y) => `M0 ${y + 1}h${MW}`).join('')

/** A small color photo, one square per pixel. `only` keeps just those pixels, on a checkered ground. */
export function Pixels({ picture, only, label, className = '', onTap, children }: {
  picture: Rgb[]
  only?: Set<number>
  label: string
  className?: string
  onTap?: (x: number, y: number) => void
  children?: ReactNode
}) {
  const by = new Map<string, number[]>()
  picture.forEach((c, i) => {
    if (only && !only.has(i)) return
    const key = c.join(' ')
    const list = by.get(key)
    if (list) list.push(i)
    else by.set(key, [i])
  })
  const click = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    onTap?.(Math.floor(((e.clientX - r.left) / r.width) * MW), Math.floor(((e.clientY - r.top) / r.height) * MH))
  }
  return (
    <svg className={`l5-px ${className}`} viewBox={`0 0 ${MW} ${MH}`} role="img" aria-label={label} shapeRendering="crispEdges" onClick={onTap ? click : undefined}>
      {only && (
        <>
          <pattern id="l5-check" width="4" height="4" patternUnits="userSpaceOnUse">
            <rect className="l5-ground" width="4" height="4" />
            <path className="l5-check" d="M0 0h2v2h-2zM2 2h2v2h-2z" />
          </pattern>
          <rect width={MW} height={MH} fill="url(#l5-check)" />
        </>
      )}
      {[...by].map(([c, cells]) => (
        <path key={c} d={area(cells)} fill={`rgb(${c})`} />
      ))}
      <path className="l5-grid" d={GRID} />
      {children}
    </svg>
  )
}
