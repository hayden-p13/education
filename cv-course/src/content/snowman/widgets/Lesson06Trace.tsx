import { useRef, useState, type PointerEvent } from 'react'
import { Widget } from '../../../components/Widget'
import { blockFaces, DISTS, project, sameBlock, sameTrace, SIZES, START, TARGET, trace, type Block, type P2 } from '../logic/pinhole'

/** Window picture: up is up, so flip y. Units are hundredths of the window's distance from the eye. */
const win = (pts: P2[]) => pts.map(([x, y]) => `${(100 * x).toFixed(2)},${(-100 * y).toFixed(2)}`).join(' ')

const PANE = 10
const clamp = (v: number, r: typeof DISTS) => Math.min(r.max, Math.max(r.min, Math.round(v / r.step) * r.step))

function ToyBlock({ block }: { block: Block }) {
  const { front, side } = trace(block)
  const [[x0, y0], [x1], [, y1]] = front
  const w = x1 - x0
  return (
    <g>
      {side && <polygon className="l6-side" points={win(side)} />}
      <polygon className="l6-face" points={win(front)} />
      <text className="l6-letter" x={100 * (x0 + w / 2)} y={-100 * ((y0 + y1) / 2)} fontSize={66 * w} textAnchor="middle" dominantBaseline="central">
        A
      </text>
    </g>
  )
}

/** The same scene seen from the side: eye, window pane, block and the two lines of sight. */
function SideSquare({ block, cls }: { block: Block; cls: string }) {
  const h = block.size / 2
  return <rect className={cls} x={block.dist - h} y={-h} width={block.size} height={block.size} />
}

export function TraceBlocks() {
  const [block, setBlock] = useState<Block>(START)
  const svg = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const same = sameTrace(block, TARGET)
  const found = same && !sameBlock(block, TARGET)
  const wider = block.size / block.dist > TARGET.size / TARGET.dist
  const says = found
    ? `A match. The first block is ${TARGET.size} cm wide, ${TARGET.dist} cm away. Yours is ${block.size} cm wide, ${block.dist} cm away. Same tracing.`
    : same
      ? 'That is the first block again: same size, same place. Now find a different one.'
      : `No match yet: your tracing is too ${wider ? 'big' : 'small'}.`

  const top = blockFaces(block).front[0]
  const onPane = project([0, top[1], top[2]], PANE)[1]
  const reach = 92 * (onPane / PANE)

  const drag = (e: PointerEvent) => {
    if (!dragging.current) return
    const m = svg.current!.getScreenCTM()
    if (m) setBlock((b) => ({ ...b, dist: clamp((e.clientX - m.e) / m.a, DISTS) }))
  }
  const slider = (key: 'dist' | 'size', label: string, ends: [string, string], r: typeof DISTS) => (
    <label className="l6-slide">
      <span>
        {label}: {block[key]} cm
      </span>
      <span className="l6-ends">
        <span>{ends[0]}</span>
        <input type="range" data-testid={`l6-${key}`} min={r.min} max={r.max} step={r.step} value={block[key]} onChange={(e) => setBlock((b) => ({ ...b, [key]: Number(e.target.value) }))} />
        <span>{ends[1]}</span>
      </span>
    </label>
  )

  return (
    <Widget id="trace-blocks" title="Trace a block on the window">
      <div className="l6-views">
        <div>
          <p className="l6-k">Through the window, from where your eye is. The dashed lines are the tracing of a first block.</p>
          <svg className="l6-window" viewBox="-30 -36 90 72" role="img" aria-label={`The window: your block, and the dashed tracing of the first block. ${says}`}>
            <rect className="l6-glass" x="-30" y="-36" width="90" height="72" />
            <ToyBlock block={block} />
            <g className={found ? 'l6-ghost hit' : 'l6-ghost'}>
              {[trace(TARGET).front, trace(TARGET).side!].map((pts, i) => (
                <polygon key={i} points={win(pts)} />
              ))}
            </g>
          </svg>
        </div>
        <div>
          <p className="l6-k">The same moment, seen from the side. You can drag the block here too.</p>
          <svg
            ref={svg}
            className="l6-sideview"
            viewBox="-7 -17 99 34"
            role="img"
            aria-label={`Side view: your block ${block.dist} cm from the eye, between two lines of sight.${found ? ' The first block sits between the same two lines.' : ''}`}
            onPointerDown={(e) => {
              dragging.current = true
              e.currentTarget.setPointerCapture?.(e.pointerId)
              drag(e)
            }}
            onPointerMove={drag}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            <path className="l6-ray" d={`M92 ${-reach}L0 0L92 ${reach}`} />
            <line className="l6-pane" x1={PANE} x2={PANE} y1="-9" y2="9" />
            <line className="l6-mark" x1={PANE} x2={PANE} y1={-onPane} y2={onPane} />
            <SideSquare block={block} cls="l6-face" />
            {found && <SideSquare block={TARGET} cls="l6-first" />}
            <path className="l6-eye" d="M-6 0Q-2.5 -4 1 0Q-2.5 4 -6 0Z" />
            <circle className="l6-pupil" cx="-1.6" cy="0" r="1.3" />
            <text className="l6-t" x="-2.5" y="9" textAnchor="middle">
              eye
            </text>
            <text className="l6-t" x={PANE} y="14" textAnchor="middle">
              window
            </text>
          </svg>
        </div>
      </div>
      {slider('dist', 'Distance', ['Near', 'Far'], DISTS)}
      {slider('size', 'Block width', ['Small', 'Large'], SIZES)}
      <p className={found ? 'l6-says hit' : 'l6-says'} aria-live="polite" data-testid="l6-match">
        {says}
      </p>
    </Widget>
  )
}
