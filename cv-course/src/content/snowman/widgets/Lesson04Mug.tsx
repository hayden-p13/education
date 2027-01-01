import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Widget } from '../../../components/Widget'
import { boxFromCorners, MUG_BOX, MUG_TRIES, MUG_VIEW, nudgeBox, overlapPercent, type Box } from '../logic/boxes'
import { Mug } from './Lesson04Drawings'

const START: Box = [60, 40, 200, 180]
const rect = ([x1, y1, x2, y2]: Box) => ({ x: x1, y: y1, width: x2 - x1, height: y2 - y1 })

export function DrawBox() {
  const [box, setBox] = useState<Box | null>(null)
  const from = useRef<[number, number] | null>(null)

  const point = (e: PointerEvent<SVGSVGElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * MUG_VIEW.w, ((e.clientY - r.top) / r.height) * MUG_VIEW.h]
  }
  const drag = (e: PointerEvent<SVGSVGElement>) => {
    if (!from.current) return
    const next = boxFromCorners(...from.current, ...point(e))
    // a tap is not a box
    if (next[2] - next[0] >= 10 && next[3] - next[1] >= 10) setBox(next)
  }
  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]
    if (!d) return
    e.preventDefault()
    setBox(box ? nudgeBox(box, d[0], d[1], e.shiftKey) : START)
  }

  const percent = box ? overlapPercent(box, MUG_BOX) : null
  const shared: Box | null = box && [Math.max(box[0], MUG_BOX[0]), Math.max(box[1], MUG_BOX[1]), Math.min(box[2], MUG_BOX[2]), Math.min(box[3], MUG_BOX[3])]
  return (
    <Widget id="draw-box" title="Draw a box around the mug">
      <p className="l4-do">Press on one corner, drag to the opposite corner, and let go.</p>
      <div className="l4-mug">
        <svg
          className="l4-pad"
          viewBox={`0 0 ${MUG_VIEW.w} ${MUG_VIEW.h}`}
          role="application"
          tabIndex={0}
          aria-label="A blue mug. Drag to draw a box. With the keyboard, arrow keys move the box and Shift with arrows changes its size."
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId)
            from.current = point(e)
          }}
          onPointerMove={drag}
          onPointerUp={(e) => {
            drag(e)
            from.current = null
          }}
          onPointerCancel={() => (from.current = null)}
          onKeyDown={onKey}
        >
          <rect className="l4-wall" width={MUG_VIEW.w} height={MUG_VIEW.h} />
          <rect x="0" y="184" width={MUG_VIEW.w} height="36" fill="#c8a574" />
          <Mug />
          {shared && shared[2] > shared[0] && shared[3] > shared[1] && <rect className="l4-shared" {...rect(shared)} />}
          {box && (
            <>
              <rect className="l4-halo" {...rect(MUG_BOX)} />
              <rect className="l4-marked" {...rect(MUG_BOX)} />
              <rect className="l4-halo" {...rect(box)} />
              <rect className="l4-yours" {...rect(box)} />
            </>
          )}
        </svg>
        <p className="l4-readout" aria-live="polite" data-testid="mug-overlap">
          {percent === null ? (
            'Overlap: draw a box first.'
          ) : (
            <>
              Overlap: <b>{percent}%</b>
            </>
          )}
        </p>
        <p className="l4-key">
          {box ? (
            <>
              <span className="l4-swatch l4-swatch-yours" /> your box <span className="l4-swatch l4-swatch-marked" /> the box a person marked{' '}
              <span className="l4-swatch l4-swatch-shared" /> covered by both
            </>
          ) : (
            'A person’s box for this mug appears once you have drawn yours.'
          )}
        </p>
      </div>
      <p className="l4-do">Or try one of these:</p>
      <div className="btnrow" role="group" aria-label="Ready-made boxes">
        {MUG_TRIES.map((t) => (
          <button key={t.label} type="button" className={box === t.box ? 'btn on' : 'btn'} onClick={() => setBox(t.box)}>
            {t.label}
          </button>
        ))}
        <button type="button" className="btn" onClick={() => setBox(null)}>
          Erase the box
        </button>
      </div>
    </Widget>
  )
}
