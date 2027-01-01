import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { MAP_WORDS } from '../logic/mapData'
import { KIND_SPOTS } from '../logic/mapKinds'
import { dist, indexOf, nearestDots, SIGNPOSTS, toScreen, type Ask } from '../logic/mapLayout'
import { MapCanvas } from './MapCanvas'
import { MapLegend } from './MapLegend'
import { MapPicker } from './MapPicker'
import { useWidth } from './mapWidth'

/** Tap a word, see its nearest neighbors. */
export function MapExplore() {
  const [picked, setPicked] = useState<number | null>(null)
  const [colored, setColored] = useState(false)
  const [spot, setSpot] = useState<string | null>(null)
  const { ref, size } = useWidth()
  const word = picked === null ? null : MAP_WORDS[picked]
  const at = (i: number) => toScreen(MAP_WORDS[i], size)
  const shown = picked === null ? [] : [picked, ...word!.n]
  // with nothing picked, the map is named by its signposts, or once colored by its kinds
  const labels: Ask[] =
    picked !== null
      ? shown.map((i) => ({ key: `${i === picked ? 'self' : 'near'}:${i}`, text: MAP_WORDS[i].w, at: at(i) }))
      : colored
        ? KIND_SPOTS.filter((s) => spot === null || s.kind.id === spot).map((s) => ({ key: `kind:${s.word}`, text: s.kind.name, at: at(s.word) }))
        : SIGNPOSTS.map(indexOf).map((i) => ({ key: `sign:${i}`, text: MAP_WORDS[i].w, at: at(i) }))

  return (
    <Widget id="map-explore" title="Tap a word and see who its neighbors are">
      <p className="map-status" data-testid="map-status" aria-live="polite">
        {word === null && colored ? (
          <span data-testid="map-surprise">
            <b>We sorted the words into kinds and added these colors afterwards. The program was never told the kinds.</b> It only saw which words turn up near which.
            Animals, food and weather gathered tightly. Things, places and actions spread into several patches, and describing
            words are scattered.
          </span>
        ) : word === null ? (
          'Tap any dot. A few are named to help you find your way.'
        ) : (
          <>
            Closest to <b>{word.w}</b>, closest first:
          </>
        )}
      </p>
      {word !== null && (
        <ol className="map-near" aria-label={`Nearest neighbors of ${word.w}`}>
          {word.n.map((i) => (
            <li key={i}>
              <button type="button" className="btn" onClick={() => setPicked(i)}>
                {MAP_WORDS[i].w}
              </button>
            </li>
          ))}
        </ol>
      )}
      {/* above the map, so the colors and what they mean arrive together */}
      <div className="btnrow">
        <button
          type="button"
          className={colored ? 'btn on' : 'btn'}
          aria-pressed={colored}
          onClick={() => {
            setColored(!colored)
            setSpot(null)
            setPicked(null)
          }}
        >
          Color by kind
        </button>
      </div>
      <div ref={ref}>
        <MapCanvas
          size={size}
          label={word ? `Flat map of words, with ${word.w} and its neighbors marked` : 'Flat map of everyday words'}
          labels={labels}
          colored={colored}
          spot={picked === null ? spot : null}
          lit={shown}
          lines={picked === null ? [] : word!.n.map((i) => [at(picked), at(i)])}
          onPoint={(p) => {
            const [i] = nearestDots(p, size, 1)
            if (dist(p, at(i)) <= 40) setPicked(i)
          }}
        />
      </div>
      {colored && (
        <>
          <MapLegend
            spot={spot}
            onPick={(id) => {
              setSpot(id)
              setPicked(null)
            }}
          />
          <p className="map-note">Tap a kind to see only its dots.</p>
        </>
      )}
      <MapPicker id="map-explore-pick" label="Or pick from the list" value={picked} onPick={setPicked} />
      <div className="btnrow">
        <button type="button" className="btn" onClick={() => setPicked(indexOf('dog'))}>
          Try “dog”
        </button>
        <button type="button" className="btn" disabled={picked === null} onClick={() => setPicked(null)}>
          Clear
        </button>
      </div>
    </Widget>
  )
}
