import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Widget } from '../../../components/Widget'
import { MAP_WORDS, NEW_WORDS } from '../logic/mapData'
import { KIND_SPOTS } from '../logic/mapKinds'
import { NOTICE } from '../logic/mapNotice'
import { caught, indexOf, nearestDots, PLACE_SIGNS, toScreen, type Ask, type Pt } from '../logic/mapLayout'
import { MapCanvas } from './MapCanvas'
import { MapLegend } from './MapLegend'
import { MapPicker } from './MapPicker'
import { useWidth } from './mapWidth'

const STEP = 14
const MOVES: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
const list = (words: string[]) => `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`

/** Put a new word where you think it belongs, then see its real neighbors. */
export function MapPlace() {
  const [round, setRound] = useState(0)
  // the pin, as shares of the map's width and height, so it stays put if the screen turns
  const [pin, setPin] = useState<Pt | null>(null)
  const [shown, setShown] = useState(false)
  const { ref, size } = useWidth()

  const word = NEW_WORDS[round]
  const here: Pt = pin ? { x: pin.x * size.width, y: pin.y * size.height } : { x: size.width / 2, y: size.height / 2 }
  const move = (p: Pt) => {
    const hold = (v: number, max: number) => Math.min(Math.max(v, 8), max - 8) / max
    setPin({ x: hold(p.x, size.width), y: hold(p.y, size.height) })
  }
  const at = (i: number) => toScreen(MAP_WORDS[i], size)
  const nextTo = nearestDots(here, size, 3).map((i) => MAP_WORDS[i].w)
  const mine = caught(here, word, size)
  const verdict = mine >= 3 ? 'You put it right in that neighborhood.' : mine > 0 ? 'You put it close to some of them.' : 'They are somewhere else on this map. Follow the lines.'

  // while placing: the names of the kinds and a few words to steer by
  const marks: Ask[] = shown
    ? word.n.map((i) => ({ key: `near:${i}`, text: MAP_WORDS[i].w, at: at(i) }))
    : [
        ...KIND_SPOTS.map((s) => ({ key: `kind:${s.word}`, text: s.kind.name, at: at(s.word) })),
        ...PLACE_SIGNS.map(indexOf).map((i) => ({ key: `sign:${i}`, text: MAP_WORDS[i].w, at: at(i) })),
      ]
  const labels: Ask[] = [{ key: `pin:${word.w}`, text: word.w, at: here }, ...marks]

  const drag = (e: PointerEvent<HTMLButtonElement>) => {
    if (shown || !e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.parentElement!.getBoundingClientRect()
    move({ x: e.clientX - r.left, y: e.clientY - r.top })
  }
  const nudge = (e: KeyboardEvent) => {
    const m = MOVES[e.key]
    if (!m || shown) return
    e.preventDefault()
    move({ x: here.x + m[0] * STEP, y: here.y + m[1] * STEP })
  }
  const go = (r: number) => {
    setRound(r)
    setPin(null)
    setShown(false)
  }

  return (
    <Widget id="map-place" title="Where does the new word belong?">
      <p className="map-status" data-testid="place-status" aria-live="polite">
        {shown ? (
          <>
            The real neighbors of <b>{word.w}</b> are {list(word.n.map((i) => MAP_WORDS[i].w))}. <span data-testid="verdict">{verdict}</span> <b className="map-aha">{NOTICE[word.w]}</b>
          </>
        ) : pin ? (
          <>
            <b>{word.w}</b> is now next to {list(nextTo)}.
          </>
        ) : (
          <>
            Word {round + 1} of {NEW_WORDS.length}: <b>{word.w}</b> is not on the map yet. Tap where you think it belongs, or drag the ring.
          </>
        )}
      </p>
      {/* the button comes before the map so it does not move off screen on a phone */}
      <div className="btnrow">
        {!shown ? (
          <button type="button" className="btn on" disabled={!pin} onClick={() => setShown(true)}>
            Show its real neighbors
          </button>
        ) : (
          <button type="button" className="btn on" onClick={() => go((round + 1) % NEW_WORDS.length)}>
            {round + 1 < NEW_WORDS.length ? 'Try the next word' : 'Start again'}
          </button>
        )}
      </div>
      <div ref={ref}>
        <MapCanvas
          size={size}
          label={`Flat map of everyday words, with your spot for ${word.w}`}
          labels={labels}
          colored
          lit={shown ? word.n : []}
          lines={shown ? word.n.map((i) => [here, at(i)]) : []}
          onPoint={(p) => !shown && move(p)}
        >
          <button
            type="button"
            className="map-pin"
            style={{ left: here.x, top: here.y }}
            aria-label={`Your spot for ${word.w}. Use the arrow keys to move it. It is next to ${list(nextTo)}.`}
            onPointerDown={(e) => e.currentTarget.setPointerCapture?.(e.pointerId)}
            onPointerMove={drag}
            onKeyDown={nudge}
          />
        </MapCanvas>
      </div>
      <MapLegend />
      {!shown && <MapPicker id="map-place-pick" label="Or put it next to a word from the list" value={null} onPick={(i) => move({ x: at(i).x + 10, y: at(i).y + 10 })} />}
    </Widget>
  )
}
