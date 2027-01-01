import { useMemo, useState, type KeyboardEvent } from 'react'
import { Slider } from '../../../components/Inputs'
import { Widget } from '../../../components/Widget'
import { appleGray, brighten, DETAIL, gray, MAX_BRIGHTNESS } from '../logic/grid'
import { Marker, Squares } from './Lesson01Pixels'

const PATCH = 4
const count = (v: number) => v.toLocaleString('en-US')

export function Lesson01Apple() {
  const [level, setLevel] = useState(0)
  const [add, setAdd] = useState(0)
  // Center of the window of numbers, as a share of the picture, so it stays put when the detail changes.
  const [spot, setSpot] = useState({ x: 0.3, y: 0.345 })
  const n = DETAIL[level]
  const img = useMemo(() => brighten(appleGray(n), add), [n, add])
  const fill = useMemo(() => img.map(gray), [img])
  const start = (share: number) => Math.min(n - PATCH, Math.max(0, Math.round(share * n - PATCH / 2)))
  const x0 = start(spot.x)
  const y0 = start(spot.y)
  const clamp = (v: number) => Math.min(1, Math.max(0, v))

  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
    if (!d) return
    e.preventDefault()
    const step = Math.max(1 / n, 0.04)
    setSpot({ x: clamp((x0 + PATCH / 2) / n + d[0] * step), y: clamp((y0 + PATCH / 2) / n + d[1] * step) })
  }

  return (
    <Widget id="apple-detail" title="Change every number at once">
      <div className="controls">
        <Slider label="Detail" min={0} max={DETAIL.length - 1} step={1} value={level} onChange={setLevel} format={(i) => `${DETAIL[i]} × ${DETAIL[i]}`} />
        <Slider label="Brightness" min={-MAX_BRIGHTNESS} max={MAX_BRIGHTNESS} step={1} value={add} onChange={setAdd} format={(v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0')} />
      </div>
      <div className="l01-pair">
        <div className="l01-pad" tabIndex={0} role="application" aria-label="Choose which numbers to read: tap the picture or use the arrow keys." onKeyDown={onKey}>
          <Squares
            fill={fill}
            n={n}
            label={`A drawn picture ${n} squares wide and ${n} tall.`}
            onPick={(col, row) => setSpot({ x: (col + 0.5) / n, y: (row + 0.5) / n })}
          >
            <Marker x={x0} y={y0} size={PATCH} />
          </Squares>
        </div>
        <div>
          <p className="l01-k">The numbers inside the outlined window</p>
          <div className="l01-patch" data-testid="patch">
            {Array.from({ length: PATCH * PATCH }, (_, i) => {
              const v = img[(y0 + Math.floor(i / PATCH)) * n + x0 + (i % PATCH)]
              return (
                <span key={i} style={{ background: gray(v), color: v > 55 ? 'black' : 'white' }}>
                  {v}
                </span>
              )
            })}
          </div>
          <p className="l01-note" aria-live="polite" data-testid="count">
            The whole picture is {count(n * n)} numbers. {add === 0 ? 'Now move the brightness.' : `All ${count(n * n)} have changed.`}
          </p>
        </div>
      </div>
    </Widget>
  )
}
