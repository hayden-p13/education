import { useMemo, useState, type KeyboardEvent } from 'react'
import { Widget } from '../../../components/Widget'
import { drawing } from '../logic/spotterDrawings'
import { COVER, cover, look, SIZE } from '../logic/spotters'
import { HIDING, type HidingId } from '../logic/spotterSpots'
import { describeScores } from '../logic/spotterView'
import { Pad, ScoreBars } from './Lesson03Shared'

const PARKED: [number, number] = [SIZE - COVER, SIZE - COVER]
const clamp = (v: number) => Math.min(SIZE - COVER, Math.max(0, v))

export function HideParts() {
  const [id, setId] = useState<HidingId>('cat')
  const [spot, setSpot] = useState<[number, number] | null>(null)
  const grid = drawing(id)
  const whole = useMemo(() => look(grid), [grid])
  const { scores, pick } = useMemo(() => (spot ? look(cover(grid, spot[0], spot[1])) : whole), [grid, spot, whole])
  const [x, y] = spot ?? PARKED

  const move = (nx: number, ny: number) => setSpot([clamp(nx), clamp(ny)])
  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!d) return
    e.preventDefault()
    const step = e.shiftKey ? 4 : 1
    move(x + d[0] * step, y + d[1] * step)
  }

  const change = whole.pick ? scores[whole.pick] - whole.scores[whole.pick] : 0
  return (
    <Widget id="hide-parts" title="Drag the gray square over the drawing">
      <div className="btnrow l3-row" role="group" aria-label="Which drawing">
        {(Object.keys(HIDING) as HidingId[]).map((k) => (
          <button
            key={k}
            type="button"
            className={id === k ? 'btn on' : 'btn'}
            aria-pressed={id === k}
            onClick={() => {
              setId(k)
              setSpot(null)
            }}
          >
            {HIDING[k].label}
          </button>
        ))}
      </div>
      <div className="l3-lab">
        <div>
          <Pad grid={grid} label={`The ${id} with a gray square. Move the square with the arrow keys; hold Shift to move faster.`} onSquare={(px, py) => move(px - 3, py - 3)} onKey={onKey}>
            <rect className={spot ? 'l3-cover' : 'l3-cover l3-parked'} x={x} y={y} width={COVER} height={COVER} />
          </Pad>
          <p className="l3-hint">{spot ? 'The toy gets no ink from under the square.' : 'Nothing is hidden yet. Drag on the drawing, or use a button.'}</p>
        </div>
        <div>
          <p className="l3-k">Hide a part</p>
          <div className="btnrow l3-row" role="group" aria-label="Hide a part">
            {HIDING[id].spots.map((s) => (
              <button key={s.label} type="button" className={spot?.[0] === s.x && spot[1] === s.y ? 'btn on' : 'btn'} onClick={() => move(s.x, s.y)}>
                {s.label}
              </button>
            ))}
            <button type="button" className="btn" onClick={() => setSpot(null)}>
              Show everything
            </button>
          </div>
          <p className="l3-k">Score for each name, out of 10</p>
          <ScoreBars scores={scores} pick={pick} before={whole.scores} />
          <p className="l3-says" aria-live="polite" data-testid="hide-says">
            {!spot
              ? `With nothing hidden, the toy says ${whole.pick}.`
              : change < 0
                ? `The ${whole.pick} score fell. Something under the square was counting.`
                : change > 0
                  ? `The ${whole.pick} score rose.`
                  : `The ${whole.pick} score did not move. It did not need what is under the square.`}
            <span className="l3-sr"> Scores: {describeScores(scores)}.</span>
          </p>
        </div>
      </div>
    </Widget>
  )
}
