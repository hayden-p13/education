import { useMemo, useState, type KeyboardEvent } from 'react'
import { Slider } from '../../../components/Inputs'
import { Widget } from '../../../components/Widget'
import { applePhoto, COLOR_N, gray, SPOT_APPLE, SPOT_LEAF } from '../logic/grid'
import { grayOf, type Rgb } from '../logic/scene'
import { Marker, Squares } from './Lesson01Pixels'

type View = 'one' | 'color' | 0 | 1 | 2
const VIEWS: { value: View; label: string }[] = [
  { value: 'one', label: 'One number per square' },
  { value: 'color', label: 'Color' },
  { value: 0, label: 'Red numbers only' },
  { value: 1, label: 'Green numbers only' },
  { value: 2, label: 'Blue numbers only' },
]
const CHANNELS = ['Red', 'Green', 'Blue']

const paint = (view: View) => (c: Rgb) => (view === 'color' ? `rgb(${c[0]} ${c[1]} ${c[2]})` : view === 'one' ? gray(grayOf(c)) : gray(Math.round(c[view] / 2.55)))

const NOTES: Record<string, string> = {
  one: 'Look at the apple and the leaf here, then tap each and compare their numbers. When you have, press “Color”.',
  color: 'Now they are easy to tell apart. Each square holds three numbers. Tap one and slide them.',
  0: 'Each square’s red number, shown as a shade. The apple is bright here and the leaf is dark.',
  1: 'Each square’s green number. Now the leaf is brighter than the apple.',
  2: 'Each square’s blue number. Apple and leaf both have very little blue.',
}

export function Lesson01Color() {
  const [photo, setPhoto] = useState<Rgb[]>(() => applePhoto(COLOR_N))
  const [view, setView] = useState<View>('one')
  const [picked, setPicked] = useState(SPOT_APPLE)
  const fill = useMemo(() => photo.map(paint(view)), [photo, view])
  const c = photo[picked]
  const x = picked % COLOR_N
  const y = Math.floor(picked / COLOR_N)

  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
    if (!d) return
    e.preventDefault()
    const clamp = (v: number) => Math.min(COLOR_N - 1, Math.max(0, v))
    setPicked(clamp(y + d[1]) * COLOR_N + clamp(x + d[0]))
  }
  const set = (channel: number, v: number) => setPhoto((old) => old.map((o, i) => (i === picked ? (o.map((w, k) => (k === channel ? v : w)) as Rgb) : o)))

  return (
    <Widget id="color-numbers" title="Same gray, different color">
      <div className="btnrow l01-views" role="group" aria-label="What to show">
        {VIEWS.map((v) => (
          <button key={v.value} type="button" className={view === v.value ? 'btn on' : 'btn'} aria-pressed={view === v.value} onClick={() => setView(v.value)}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="l01-pair">
        <div>
          <div className="l01-pad" tabIndex={0} role="application" aria-label="Choose a square: tap the picture or use the arrow keys." onKeyDown={onKey}>
            <Squares fill={fill} n={COLOR_N} label="A drawn apple with a stem and a leaf, 32 squares each way." onPick={(col, row) => setPicked(row * COLOR_N + col)}>
              <Marker x={x - 0.5} y={y - 0.5} size={2} />
            </Squares>
          </div>
          <div className="btnrow l01-jumps">
            <button type="button" className="btn" onClick={() => setPicked(SPOT_APPLE)}>
              Pick the apple
            </button>
            <button type="button" className="btn" onClick={() => setPicked(SPOT_LEAF)}>
              Pick the leaf
            </button>
          </div>
        </div>
        <div>
          <p className="l01-k">The chosen square</p>
          <div className="l01-chosen">
            <span className="l01-swatch" style={{ background: paint(view)(c) }} />
            <span data-testid="numbers">{view === 'one' ? `One number: ${grayOf(c)} (0 to 100)` : `Red ${c[0]}, green ${c[1]}, blue ${c[2]}`}</span>
          </div>
          {view !== 'one' && (
            <div className="controls l01-mix">
              {CHANNELS.map((name, k) => (
                <Slider key={name} label={name} min={0} max={255} step={1} value={c[k]} onChange={(v) => set(k, v)} />
              ))}
              <button type="button" className="btn" onClick={() => setPhoto(applePhoto(COLOR_N))}>
                Put the colors back
              </button>
            </div>
          )}
          <p className="l01-note" aria-live="polite">
            {NOTES[view]}
          </p>
        </div>
      </div>
    </Widget>
  )
}
