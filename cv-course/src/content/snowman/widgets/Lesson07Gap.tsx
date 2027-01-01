import { useMemo, useState } from 'react'
import { Widget } from '../../../components/Widget'
import { distanceFromShift, HALF, LAB, match, oneDotRange, project, cameraX, row, shiftOf, spotX, starHidden, W, WALL_Z, type Paint, type Spot } from '../logic/stereo'
import { Picture } from './Lesson07Scene'

const m = (d: number) => `${d.toFixed(1)} m`

export function GapLab() {
  const [gap, setGap] = useState(LAB.gaps.step * 2)
  const [paint, setPaint] = useState<Paint>('striped')
  const [spot, setSpot] = useState<Spot>('middle')
  const x = spotX(spot, gap)
  const [left, right] = useMemo(() => [row('left', gap, paint), row('right', gap, paint)], [gap, paint])
  const found = match(left, right, x)
  const rowV = project(0, LAB.rowY, LAB.mugZ, cameraX('left', gap)).v
  const mug = { x: LAB.mugX, z: LAB.mugZ }
  const scene = { gap, mug, paint, clock: LAB.clock, star: LAB.star }
  const hidden = starHidden(gap, 'right')
  const range = oneDotRange(gap, WALL_Z)
  const frame = (from: number, to: number, cls: string) => (
    <g>
      <line className="l7-row" x1="0" x2={W} y1={rowV} y2={rowV} />
      <rect className={`${cls} l7-halo`} x={from} y={rowV - 11} width={to - from} height="22" />
      <rect className={cls} x={from} y={rowV - 11} width={to - from} height="22" />
    </g>
  )
  return (
    <Widget id="gap-lab" title="Let the computer find the match">
    <div className="l7">
      <label className="l7-slider">
        <span>
          Gap between the cameras: <b data-testid="l7-gap">{Math.round(gap * 100)} cm</b>
        </span>
        <span className="l7-ends">
          <i>narrow</i>
          <input type="range" min={LAB.gaps.min} max={LAB.gaps.max} step={LAB.gaps.step} value={gap} onChange={(e) => setGap(Number(e.target.value))} aria-label="Gap between the cameras" />
          <i>wide</i>
        </span>
      </label>
      <div className="btnrow l7-btns">
        {(['striped', 'plain'] as const).map((p) => (
          <button key={p} type="button" className={`btn${paint === p ? ' on' : ''}`} aria-pressed={paint === p} onClick={() => setPaint(p)}>
            {p === 'striped' ? 'Striped mug' : 'Plain mug'}
          </button>
        ))}
      </div>
      <div className="btnrow l7-btns">
        {(
          [
            ['middle', 'Frame the middle of the mug'],
            ['edge', 'Frame its left outline'],
            ['wall', 'Frame bare wall'],
          ] as const
        ).map(([s, label]) => (
          <button key={s} type="button" className={`btn${spot === s ? ' on' : ''}`} aria-pressed={spot === s} onClick={() => setSpot(s)}>
            {label}
          </button>
        ))}
      </div>
      <Picture {...scene} side="left" onPick={(u) => setSpot(Math.round(u))} label={`Left camera: a ${paint} mug, a star and a clock on the wall, with a small frame on one spot`}>
        {frame(x - HALF, x + HALF + 1, 'l7-frame')}
      </Picture>
      <Picture {...scene} side="right" label="Right camera: where the computer finds what is in the frame">
        {frame(x - found.max - HALF, x - found.min + HALF + 1, found.found ? 'l7-frame' : 'l7-band')}
      </Picture>
      <p className={`l7-answer${found.found ? '' : ' l7-lost'}`} data-testid="l7-match" aria-live="polite">
        {found.found
          ? `Found one place. It jumped ${found.shift} pixels, so it is ${m(distanceFromShift(gap, found.shift))} away.`
          : 'Cannot tell. Many places along the line look just as good (the wide box), so there is no jump to measure and no distance.'}
      </p>
      <p className="l7-note">The computer takes what is inside the left frame and looks for it along the dashed line on the right. You can also tap the left picture to move the frame.</p>
      <dl className="l7-facts">
        <div>
          <dt>The star on the wall</dt>
          <dd data-testid="l7-star">
            {hidden === 0 ? 'Both cameras see it.' : hidden < 1 ? 'The mug hides part of it from the right camera.' : 'The right camera cannot see it at all, so there is nothing to compare.'}
          </dd>
        </div>
        <div>
          <dt>The clock, truly {m(WALL_Z)} away</dt>
          <dd data-testid="l7-clock">
            It jumps {Math.round(shiftOf(gap, WALL_Z))} pixels. Misread that by one pixel and it seems to be anywhere from {m(range.near)} to {m(range.far)}.
          </dd>
        </div>
      </dl>
    </div>
    </Widget>
  )
}
