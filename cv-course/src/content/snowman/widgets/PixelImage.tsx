import type { ReactNode } from 'react'
import { H, W, type Img, type Rgb } from '../logic/scene'

const square = (i: number) => `M${i % W} ${Math.floor(i / W)}h1v1h-1z`

/** One path per shade, so a thousand squares stay a few dozen elements. */
function paths(cells: [key: string, index: number][]): [string, string][] {
  const by = new Map<string, string>()
  for (const [key, i] of cells) by.set(key, (by.get(key) ?? '') + square(i))
  return [...by]
}

/** A small gray photo, one square per number. The grays are the data itself, so they do not change with the theme. */
export function Photo({ img, label, children }: { img: Img; label: string; children?: ReactNode }) {
  return (
    <svg className="px" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} shapeRendering="crispEdges">
      {paths(img.map((v, i) => [String(Math.round(v)), i])).map(([v, d]) => (
        <path key={v} d={d} fill={`hsl(0 0% ${v}%)`} />
      ))}
      {children}
    </svg>
  )
}

/** The same scene as a person sees it. Colors are picture data, so they do not change with the theme. */
export function ColorPhoto({ pixels, label, children }: { pixels: Rgb[]; label: string; children?: ReactNode }) {
  return (
    <svg className="px" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} shapeRendering="crispEdges">
      {paths(pixels.map((c, i) => [c.join(' '), i])).map(([c, d]) => (
        <path key={c} d={d} fill={`rgb(${c})`} />
      ))}
      {children}
    </svg>
  )
}

/** Full color means a response of this size or more. */
const FULL = 120
const STEPS = 10

/** The stencil's responses: one color when the second side is brighter, another when the first is. */
export function ResponseMap({ map, shown, faint, label }: { map: number[]; shown?: (i: number) => boolean; faint?: Img; label: string }) {
  const cells: [string, number][] = []
  map.forEach((r, i) => {
    if (shown && !shown(i)) return
    const level = Math.round((Math.min(FULL, Math.abs(r)) / FULL) * STEPS)
    if (level > 0) cells.push([`${r > 0 ? 'plus' : 'minus'} ${level}`, i])
  })
  return (
    <svg className="px px-map" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect className="px-ground" width={W} height={H} />
      {faint && (
        <g className="px-faint">
          {paths(faint.map((v, i) => [String(v), i])).map(([v, d]) => (
            <path key={v} d={d} fill={`hsl(0 0% ${v}%)`} />
          ))}
        </g>
      )}
      {paths(cells).map(([key, d]) => {
        const [side, level] = key.split(' ')
        return <path key={key} d={d} className={`px-${side}`} fillOpacity={Number(level) / STEPS} />
      })}
    </svg>
  )
}
