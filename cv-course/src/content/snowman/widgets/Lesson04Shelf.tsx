import { useId, useState } from 'react'
import { Widget } from '../../../components/Widget'
import { CAN, CANS, countAt, DETECTIONS, LIMIT, type Detection } from '../logic/boxes'
import { Can } from './Lesson04Drawings'

const VIEW = { w: 360, h: 176 }
// back cans first, so that the front ones stand in front of them
const BACK_TO_FRONT = CANS.map((c, i) => ({ ...c, i })).sort((a, b) => a.y - b.y)

const Frame = ({ d, className }: { d: Detection; className: string }) => (
  <rect className={className} x={d.box[0]} y={d.box[1]} width={d.box[2] - d.box[0]} height={d.box[3] - d.box[1]} />
)

const cans = (n: number) => `${n} ${n === 1 ? 'can' : 'cans'}`

export function Shelf() {
  const [limit, setLimit] = useState(LIMIT.max)
  const id = useId()
  const { kept, count, missed, doubled } = countAt(limit)
  const verdict =
    missed.length && doubled.length
      ? 'Look closely: the number may be right, but the boxes are wrong.'
      : missed.length
        ? 'Too low. Cans that are really there have no box.'
        : 'Too high. Some cans are counted more than once.'
  return (
    <Widget id="shelf" title="Clean up the boxes, then read the count">
      <p className="l4-toy">Hand-made toy: we drew these cans and typed in the boxes and scores ourselves. No model is looking.</p>
      <div className="l4-shelf">
        <p className="l4-count" aria-live="polite">
          <span>
            Count (boxes kept): <b data-testid="count">{count}</b>
          </span>
          <span>
            Cans on the shelf: <b>{CANS.length}</b>
          </span>
        </p>
        <svg className="l4-pic" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={`A crowded shelf with ${CANS.length} drink cans, some partly behind others. ${count} boxes are kept.`}>
          <rect className="l4-wall" width={VIEW.w} height={VIEW.h} />
          <rect x="0" y="150" width={VIEW.w} height="10" fill="#9a7448" />
          {BACK_TO_FRONT.map((c) => (
            <Can key={c.i} x={c.x} y={c.y} color={c.color} />
          ))}
          {DETECTIONS.map((d, i) => !kept.includes(i) && <Frame key={i} d={d} className="l4-dropped" />)}
          {kept.map((i) => (
            <g key={i}>
              <Frame d={DETECTIONS[i]} className="l4-halo" />
              <Frame d={DETECTIONS[i]} className="l4-kept" />
            </g>
          ))}
          {kept.map((i) => {
            const { box, score, label } = DETECTIONS[i]
            const y = label === 'above' ? box[1] - 14 : box[3] + 1
            return (
              <g key={i} className="l4-badge">
                <rect x={box[0]} y={y} width="20" height="13" rx="3" />
                <text x={box[0] + 10} y={y + 10}>
                  {score}
                </text>
              </g>
            )
          })}
          {missed.map((c) => (
            <g key={c} className="l4-nobox">
              <rect x={CANS[c].x + CAN.w / 2 - 24} y="4" width="48" height="16" rx="4" />
              <text x={CANS[c].x + CAN.w / 2} y="16">
                no box
              </text>
              <path d={`M${CANS[c].x + CAN.w / 2} 20V${CANS[c].y - 2}`} />
            </g>
          ))}
        </svg>
        <p className="l4-key">
          <span className="l4-swatch l4-swatch-yours" /> kept, with its score out of 100 <span className="l4-swatch l4-swatch-dropped" /> thrown away
        </p>
      </div>
      <div className="l4-slider">
        <label htmlFor={id}>How much overlap means “the same can”?</label>
        <input id={id} type="range" min={LIMIT.min} max={LIMIT.max} step={LIMIT.step} value={limit} aria-valuetext={`${limit}% overlap`} onChange={(e) => setLimit(Number(e.target.value))} />
        <div className="l4-ends" aria-hidden="true">
          <span>a little is enough</span>
          <b>{limit}%</b>
          <span>only nearly total</span>
        </div>
      </div>
      <div className="l4-result" aria-live="polite" data-testid="shelf-says">
        <p>
          With no box: {cans(missed.length)}. With two or more boxes: {cans(doubled.length)}.
        </p>
        <p>
          <b>{verdict}</b>
        </p>
      </div>
    </Widget>
  )
}
