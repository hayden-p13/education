import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { cameraX, F, mugRect, project, shiftOf, VIEWS, WALL_Z } from '../logic/stereo'
import { Picture } from './Lesson07Scene'

const pixels = (d: number) => `${Math.round(d)} pixels`

export function TwoViews() {
  const [z, setZ] = useState(1.5)
  const mug = { x: VIEWS.mugX, z }
  const scene = { gap: VIEWS.gap, mug, paint: 'striped' as const, clock: VIEWS.clock }
  const was = mugRect(mug.x, z, cameraX('left', VIEWS.gap))
  const now = mugRect(mug.x, z, cameraX('right', VIEWS.gap))
  const clock = project(VIEWS.clock.x, VIEWS.clock.y, WALL_Z, cameraX('left', VIEWS.gap))
  const jump = shiftOf(VIEWS.gap, z)
  const arrowY = now.v + now.h + 9
  return (
    <Widget id="two-views" title="Two cameras, one mug">
    <div className="l7">
      <p className="l7-note">Two cameras, side by side, {Math.round(VIEWS.gap * 100)} cm apart, facing the same way.</p>
      <label className="l7-slider">
        <span>
          Move the mug: <b data-testid="l7-distance">{z.toFixed(1)} m</b> from the cameras
        </span>
        <span className="l7-ends">
          <i>near</i>
          <input type="range" min={VIEWS.near} max={VIEWS.far} step={0.1} value={z} onChange={(e) => setZ(Number(e.target.value))} aria-label="Distance of the mug" />
          <i>far</i>
        </span>
      </label>
      <Picture {...scene} side="left" label={`Left camera: a striped mug ${z.toFixed(1)} meters away and a clock on the far wall`} />
      <Picture {...scene} side="right" label="Right camera: the same mug and clock, each a little further left">
        <g className="l7-ghost">
          <rect x={was.u} y={was.v} width={was.w} height={was.h} />
          <circle cx={clock.u} cy={clock.v} r={(F * VIEWS.clock.r) / WALL_Z} />
        </g>
        <path className="l7-arrow" d={`M${was.u} ${arrowY}H${now.u}m6 -4l-6 4l6 4M${was.u} ${arrowY - 5}v10`} />
      </Picture>
      <p className="l7-note">Dashed outlines: where the mug and the clock were in the left picture.</p>
      <p className="l7-read" aria-live="polite">
        <span>
          Mug jumped <b data-testid="l7-mug-jump">{pixels(jump)}</b>
        </span>
        <span>
          Clock jumped <b data-testid="l7-clock-jump">{pixels(shiftOf(VIEWS.gap, WALL_Z))}</b>
        </span>
      </p>
    </div>
    </Widget>
  )
}
