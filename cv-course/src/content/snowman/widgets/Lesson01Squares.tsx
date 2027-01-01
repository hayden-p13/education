import { useRef, useState, type KeyboardEvent } from 'react'
import { Slider } from '../../../components/Inputs'
import { Widget } from '../../../components/Widget'
import { HEART, TINY } from '../logic/grid'

type View = 'numbers' | 'both' | 'picture'
const VIEWS: { value: View; label: string }[] = [
  { value: 'numbers', label: 'Numbers only' },
  { value: 'both', label: 'Numbers and shades' },
  { value: 'picture', label: 'Shades only' },
]
const START = 3 * TINY + 3

const where = (i: number) => `row ${Math.floor(i / TINY) + 1}, column ${(i % TINY) + 1}`

export function Lesson01Squares() {
  const [img, setImg] = useState(HEART)
  const [view, setView] = useState<View>('numbers')
  const [picked, setPicked] = useState(START)
  const grid = useRef<HTMLDivElement>(null)

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: TINY, ArrowUp: -TINY }[e.key]
    if (!step) return
    e.preventDefault()
    const next = picked + step
    if (next < 0 || next >= img.length || (Math.abs(step) === 1 && Math.floor(next / TINY) !== Math.floor(picked / TINY))) return
    setPicked(next)
    grid.current?.querySelectorAll('button')[next].focus()
  }

  return (
    <Widget id="tiny-picture" title="Change one number">
      <div className="btnrow l01-views" role="group" aria-label="What to show">
        {VIEWS.map((v) => (
          <button key={v.value} type="button" className={view === v.value ? 'btn on' : 'btn'} aria-pressed={view === v.value} onClick={() => setView(v.value)}>
            {v.label}
          </button>
        ))}
      </div>
      <div className="l01-grid" ref={grid} role="group" aria-label="The tiny picture, 8 squares by 8. Arrow keys move between squares." onKeyDown={onKey}>
        {img.map((v, i) => (
          <button
            key={i}
            type="button"
            className={i === picked ? 'l01-cell is-picked' : 'l01-cell'}
            style={view === 'numbers' ? undefined : { background: `hsl(0 0% ${v}%)`, color: v > 55 ? 'black' : 'white' }}
            tabIndex={i === picked ? 0 : -1}
            aria-pressed={i === picked}
            aria-label={`${where(i)}: ${v}`}
            onClick={() => setPicked(i)}
          >
            {view === 'picture' ? '' : v}
          </button>
        ))}
      </div>
      <div className="controls l01-edit">
        <Slider label={`The square in ${where(picked)}`} min={0} max={100} step={1} value={img[picked]} onChange={(v) => setImg((old) => old.map((o, i) => (i === picked ? v : o)))} />
        <button type="button" className="btn" onClick={() => setImg(HEART)}>
          Put the numbers back
        </button>
      </div>
      <p className="l01-note" aria-live="polite">
        {view === 'numbers'
          ? 'These 64 numbers are all a computer gets. Can you tell what the picture shows? Then press “Shades only”.'
          : 'Tap a square and slide its number. Toward 0 it turns black, toward 100 it turns white.'}
      </p>
    </Widget>
  )
}
