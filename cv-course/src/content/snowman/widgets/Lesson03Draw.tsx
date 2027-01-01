import { useMemo, useState, type KeyboardEvent } from 'react'
import { Widget } from '../../../components/Widget'
import { drawing, DRAWINGS, type DrawingId } from '../logic/spotterDrawings'
import { emptyGrid, look, PART_NAMES, SIZE, STENCILS, stroke, VOTES, type Grid } from '../logic/spotters'
import { describeScores, squares } from '../logic/spotterView'
import { Pad, ScoreBars } from './Lesson03Shared'

type Tool = 'pen' | 'blob' | 'eraser'
const TOOLS: { value: Tool; label: string }[] = [
  { value: 'pen', label: 'Pen' },
  { value: 'blob', label: 'Blob (for eyes)' },
  { value: 'eraser', label: 'Eraser' },
]

/** One dab or drag of a tool. The blob and the eraser are 2 squares wide. */
function paint(g: Grid, tool: Tool, x: number, y: number, from: [number, number] | null): Grid {
  const [fx, fy] = from ?? [x, y]
  if (tool === 'pen') return stroke(g, fx, fy, x, y)
  const value = tool === 'eraser' ? 0 : 1
  return [0, 1].reduce((out, dy) => [0, 1].reduce((o, dx) => stroke(o, fx + dx, fy + dy, x + dx, y + dy, value), out), g)
}

export function DrawSpot() {
  const [grid, setGrid] = useState<Grid>(() => drawing('cat'))
  const [shown, setShown] = useState<DrawingId | null>('cat')
  const [tool, setTool] = useState<Tool>('pen')
  const [cursor, setCursor] = useState<[number, number]>([12, 12])
  const [keys, setKeys] = useState(false)
  const { maps, parts, scores, pick } = useMemo(() => look(grid), [grid])
  const blank = !grid.some(Boolean)

  const load = (id: DrawingId | null) => {
    setShown(id)
    setGrid(id ? drawing(id) : emptyGrid())
  }
  const dab = (x: number, y: number, from: [number, number] | null, using = tool) => {
    setShown(null)
    setCursor([x, y])
    setGrid((g) => paint(g, using, x, y, from))
  }
  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (d) {
      e.preventDefault()
      setKeys(true)
      setCursor(([x, y]) => [Math.min(SIZE - 1, Math.max(0, x + d[0])), Math.min(SIZE - 1, Math.max(0, y + d[1]))])
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      setKeys(true)
      dab(cursor[0], cursor[1], null)
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault()
      dab(cursor[0], cursor[1], null, 'eraser')
    }
  }

  const rings = pick ? VOTES[pick].flatMap((v) => parts[v.part]) : []

  return (
    <Widget id="draw-and-spot" title="Draw it, and watch the spotters">
      <p className="l3-toy">
        <b>A toy built by hand, not a trained model.</b> A person chose its stencils, its parts and its points, and it knows three
        names: cat, house and fish. The giraffe and the mug are not on its list.
      </p>
      <div className="btnrow l3-row" role="group" aria-label="Ready-made drawings">
        {DRAWINGS.map((d) => (
          <button key={d.id} type="button" className={shown === d.id ? 'btn on' : 'btn'} aria-pressed={shown === d.id} onClick={() => load(d.id)}>
            {d.label}
          </button>
        ))}
        <button type="button" className="btn" onClick={() => load(null)}>
          Blank page
        </button>
      </div>
      <p className="l3-hint l3-limit">
        This toy only finds points made of slanted lines, and eyes drawn with the Blob tool, so your own drawing may score low.
      </p>
      <div className="l3-lab">
        <div>
          <Pad
            grid={grid}
            label={`Drawing pad${shown ? `, showing the ${shown}` : ''}. Move with the arrow keys, press Space to draw and Backspace to erase.`}
            onSquare={(x, y, { from }) => {
              setKeys(false)
              dab(x, y, from)
            }}
            onKey={onKey}
            cursor={keys ? cursor : undefined}
          >
            {rings.map((s, i) => (
              <circle key={i} className="l3-ring" cx={s.x + 0.5} cy={s.y + 0.5} r={1.8} />
            ))}
          </Pad>
          <div className="btnrow l3-row" role="group" aria-label="Drawing tool">
            {TOOLS.map((t) => (
              <button key={t.value} type="button" className={tool === t.value ? 'btn on' : 'btn'} aria-pressed={tool === t.value} onClick={() => setTool(t.value)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="l3-k">Score for each name, out of 10</p>
          <ScoreBars scores={scores} pick={pick} />
          <p className="l3-says" aria-live="polite" data-testid="says">
            {pick ? (
              <>
                The toy says: <b>{pick}</b>
              </>
            ) : blank ? (
              'Nothing drawn yet.'
            ) : (
              'No part found yet, so every name is at 0.'
            )}
            <span className="l3-sr"> Scores: {describeScores(scores)}.</span>
          </p>
          {pick && (
            <>
              <p className="l3-k">Why “{pick}”? The parts it looks for (ringed on the pad)</p>
              <ul className="l3-parts">
                {VOTES[pick].map((v) => (
                  <li key={v.part} className={parts[v.part].length ? 'l3-found' : undefined}>
                    {parts[v.part].length >= v.need ? '✓' : parts[v.part].length ? '◐' : '✗'} {PART_NAMES[v.part]}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <p className="l3-k">The first layer: each stencil slides over every square. Color marks a big response.</p>
      <div className="l3-maps">
        {STENCILS.map((s) => (
          <figure key={s.id}>
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`Where the ${s.name.toLowerCase()} stencil gives a big response.`}>
              <rect className="l3-paper" width={SIZE} height={SIZE} />
              <path className="l3-faint" d={squares(grid)} />
              <path className="l3-hit" d={squares(maps[s.id].map((r) => r >= s.enough))} transform={s.id === 'dot' ? 'translate(0.5 0.5)' : undefined} />
            </svg>
            <figcaption>
              <span className="l3-mini" style={{ gridTemplateColumns: `repeat(${s.grid.length}, 10px)` }} aria-hidden="true">
                {s.grid.flat().map((w, i) => (
                  <i key={i} className={w > 0 ? 'l3-plus' : 'l3-minus'}>
                    {w > 0 ? '+' : '−'}
                  </i>
                ))}
              </span>
              {s.name}
            </figcaption>
          </figure>
        ))}
      </div>
    </Widget>
  )
}
