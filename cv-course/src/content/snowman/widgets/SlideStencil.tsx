import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useAnimation } from '../../../components/useAnimation'
import { Widget } from '../../../components/Widget'
import { H, SCENE, W } from '../logic/scene'
import { piles, responseAt, responseMap, SPOTS } from '../logic/stencil'
import { Photo, ResponseMap } from './PixelImage'

const MAP = responseMap(SCENE, 'across')
const clamp = (v: number, size: number) => Math.min(size - 2, Math.max(1, v))
const signed = (v: number) => (v < 0 ? `−${-v}` : String(v))
/** The part of the photo shown enlarged on narrow screens, in squares. */
const LOUPE = { w: 16, h: 9 }

function Stencil({ x, y }: { x: number; y: number }) {
  return (
    <g className="stencil" transform={`translate(${x - 1} ${y - 1})`}>
      <rect className="stencil-minus" width={1} height={3} />
      <rect className="stencil-plus" x={2} width={1} height={3} />
      <rect className="stencil-halo" width={3} height={3} />
      <rect className="stencil-edge" width={3} height={3} />
    </g>
  )
}

/** The squares around the stencil, enlarged above the photo so a finger on the photo does not hide them. */
function Loupe({ x, y, response }: { x: number; y: number; response: number }) {
  const left = Math.min(W - LOUPE.w, Math.max(0, x - Math.floor(LOUPE.w / 2)))
  const top = Math.min(H - LOUPE.h, Math.max(0, y - Math.floor(LOUPE.h / 2)))
  return (
    <figure className="loupe" aria-hidden="true">
      <svg className="px" viewBox={`${left} ${top} ${LOUPE.w} ${LOUPE.h}`} shapeRendering="crispEdges">
        {Array.from({ length: LOUPE.w * LOUPE.h }, (_, i) => {
          const cx = left + (i % LOUPE.w)
          const cy = top + Math.floor(i / LOUPE.w)
          return <rect key={i} x={cx} y={cy} width={1.02} height={1.02} fill={`hsl(0 0% ${SCENE[cy * W + cx]}%)`} />
        })}
        <Stencil x={x} y={y} />
      </svg>
      <figcaption>
        Enlarged around the stencil. Response here: <b>{signed(response)}</b>
      </figcaption>
    </figure>
  )
}
const PLATE = Math.abs(responseAt(SCENE, 'across', SPOTS.plate.x, SPOTS.plate.y))
const SHADOW = Math.abs(responseAt(SCENE, 'across', SPOTS.shadow.x, SPOTS.shadow.y))

type Guess = 'plate' | 'shadow' | 'same'
const GUESSES: { value: Guess; label: string }[] = [
  { value: 'plate', label: 'The plate’s edge' },
  { value: 'shadow', label: 'The shadow’s edge' },
  { value: 'same', label: 'About the same' },
]

function meaning(r: number): string {
  if (r === 0) return 'Both sides match, so nothing changes here.'
  const side = r > 0 ? 'right' : 'left'
  const sign = r < 0 ? ' The minus only says which side; the strength is the number without it.' : ''
  return `${Math.abs(r) >= 40 ? `A sharp change: the ${side} side is brighter.` : `A small change: the ${side} side is a bit brighter.`}${sign}`
}

export function SlideStencil() {
  const [spot, setSpot] = useState<{ x: number; y: number }>({ x: SPOTS.table.x, y: SPOTS.table.y })
  const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set())
  const [guess, setGuess] = useState<Guess | null>(null)
  const anim = useAnimation({ steps: H, autoplay: false, initial: 0, intervalMs: 80, onFrame: () => {} })
  const pad = useRef<HTMLDivElement>(null)

  // Stop on the finished picture instead of looping.
  const { t, playing, pause } = anim
  useEffect(() => {
    if (playing && t >= H) pause()
  }, [playing, t, pause])

  const move = (x: number, y: number) => {
    const next = { x: clamp(x, W), y: clamp(y, H) }
    setSpot(next)
    setVisited((v) => new Set(v).add(next.y * W + next.x))
  }
  const fromPointer = (e: PointerEvent) => {
    const r = pad.current!.querySelector('svg')!.getBoundingClientRect()
    move(Math.floor(((e.clientX - r.left) / r.width) * W), Math.floor(((e.clientY - r.top) / r.height) * H))
  }
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 5 : 1
    const dx = e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0
    const dy = e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0
    if (!dx && !dy) return
    e.preventDefault()
    move(spot.x + dx, spot.y + dy)
  }

  const p = piles(SCENE, spot.x, spot.y)
  const all = t >= H
  const shown = (i: number) => i < t * W || visited.has(i)

  const run = () => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) anim.goto(H)
    else anim.play()
  }
  const reset = () => {
    anim.reset()
    setVisited(new Set())
    setGuess(null)
    setSpot({ x: SPOTS.table.x, y: SPOTS.table.y })
  }

  return (
    <Widget id="slide-stencil" title="Drag the stencil over the photo" ref={anim.ref}>
      <div className="guess">
        <p className="guess-q">
          <b>Guess first, then try it.</b> The stencil gives each spot a number. Which gets the bigger one, ignoring any minus sign: the rim of the plate or the edge of the shadow?
        </p>
        <div className="btnrow" role="group" aria-label="Your guess">
          {GUESSES.map((g) => (
            <button key={g.value} type="button" className={guess === g.value ? 'btn on' : 'btn'} aria-pressed={guess === g.value} onClick={() => setGuess(g.value)}>
              {g.label}
            </button>
          ))}
        </div>
        <p className="guess-a" aria-live="polite">
          {guess &&
            `${guess === 'shadow' ? 'Yes.' : 'Not this time.'} The shadow wins: ${SHADOW} against ${PLATE}, ignoring the sign. The stencil has no idea that one edge belongs to a plate and the other to a patch of shade.`}
        </p>
      </div>

      <div className="stencil-lab">
        <div>
          <Loupe x={spot.x} y={spot.y} response={p.response} />
          <div
            className="pad"
            ref={pad}
            tabIndex={0}
            role="application"
            aria-label={`Stencil on the photo, ${spot.x + 1} squares from the left and ${spot.y + 1} from the top. Move it with the arrow keys; hold Shift to move faster.`}
            onKeyDown={onKey}
            onPointerDown={(e) => {
              e.preventDefault()
              e.currentTarget.focus()
              e.currentTarget.setPointerCapture?.(e.pointerId)
              fromPointer(e)
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture?.(e.pointerId)) fromPointer(e)
            }}
          >
            <Photo img={SCENE} label="The gray version of a drawn photo seen from above: an apple on a plate, a striped tablecloth, and a slanting shadow that falls over the right side of the cloth and the edge of the plate.">
              <Stencil x={spot.x} y={spot.y} />
            </Photo>
          </div>
          <div className="btnrow jumps" role="group" aria-label="Jump the stencil to a place">
            {Object.values(SPOTS).map((s) => (
              <button key={s.label} type="button" className={spot.x === s.x && spot.y === s.y ? 'btn on' : 'btn'} onClick={() => move(s.x, s.y)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="under">
          <p className="under-k">Under the stencil (the middle three are not used)</p>
          <div className="nine" aria-hidden="true">
            {[0, 1, 2].map((row) =>
              [p.minus, p.skipped, p.plus].map((col, c) => (
                <span key={`${row}-${c}`} className={`cell cell-${c}`} style={{ background: `hsl(0 0% ${col[row]}%)`, color: col[row] > 55 ? 'black' : 'white' }}>
                  <i>{c === 0 ? '−' : c === 2 ? '+' : ''}</i>
                  {col[row]}
                </span>
              )),
            )}
          </div>
          <div className="sum" aria-live="polite">
            <p>
              <span className="side side-plus">+ side</span> {p.plus.join(' + ')} = {p.plusSum}
            </p>
            <p>
              <span className="side side-minus">− side</span> {p.minus.join(' + ')} = {p.minusSum}
            </p>
            <p className="response">
              Response: {p.plusSum} − {p.minusSum} = <b data-testid="response">{signed(p.response)}</b>
            </p>
            <p className="meaning">{meaning(p.response)}</p>
          </div>
        </div>
      </div>

      <div className="everywhere">
        <div className="btnrow">
          <button type="button" className="btn run" onClick={playing ? anim.pause : run} disabled={all}>
            {playing ? 'Pause' : t > 0 && !all ? 'Carry on' : 'Try it on every spot'}
          </button>
          <button type="button" className="btn" onClick={reset}>
            Start over
          </button>
        </div>
        <div className="map-wrap">
          <ResponseMap map={MAP} shown={shown} faint={all ? undefined : SCENE} label={all ? 'The response at every spot. Bright lines mark the left and right sides of the plate and apple, both sides of each stripe, and the slanting edge of the shadow, which is stronger than the plate’s rim.' : 'The responses collected so far.'} />
          {t === 0 && visited.size === 0 && (
            <p className="map-hint">
              <span>Drag the stencil, or press “Try it on every spot”</span>
            </p>
          )}
        </div>
        <p className="map-key">
          <span className="key key-plus" /> right side brighter <span className="key key-minus" /> left side brighter. Stronger color, stronger response.
        </p>
        <p className="map-note" aria-live="polite">
          {all
            ? 'Find the long slanting line on the right of the picture you just made. That is the shadow’s edge, and it shows up more strongly than the rim of the plate. The tops and bottoms of the plate are missing, because this stencil only compares left with right.'
            : 'Every spot you visit leaves its response here, over a faint copy of the photo. Or let the stencil visit them all.'}
        </p>
      </div>
    </Widget>
  )
}
