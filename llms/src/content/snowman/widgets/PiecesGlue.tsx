import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { boxSize, cut, listLength, STEPS, TOY_WORDS, UNSEEN } from '../logic/piecesToy'

/** A word as colored bricks. Single letters are plain, glued pieces are colored. */
function Bricks({ word, k, latest }: { word: string; k: number; latest?: string }) {
  return (
    <span className="pg-bricks">
      {cut(word, k).map((p, i) => (
        <span key={i} className={p === latest ? 'pg-brick new' : p.length > 1 ? 'pg-brick glued' : 'pg-brick'}>
          {p}
        </span>
      ))}
    </span>
  )
}

export function PiecesGlue() {
  const [k, setK] = useState(0)
  const [unseen, setUnseen] = useState('stalking')
  const next = STEPS[k]
  const last = STEPS[k - 1]
  const latest = last ? last.a + last.b : undefined

  return (
    <Widget id="pieces-glue" title="Fill the box yourself">
      <p className="pg-next" aria-live="polite">
        {next ? (
          <>
            Most frequent neighbors now: <b>{next.a}</b> + <b>{next.b}</b>, side by side {next.count} times.
          </>
        ) : (
          'No two neighbors occur together more than once. The box is finished.'
        )}
      </p>
      <div className="btnrow">
        <button type="button" className="btn pg-go" disabled={!next} onClick={() => setK(k + 1)}>
          Glue the most frequent pair
        </button>
        <button type="button" className="btn" disabled={!next} onClick={() => setK(Math.min(k + 5, STEPS.length))}>
          Glue 5
        </button>
        <button type="button" className="btn" disabled={k === 0} onClick={() => setK(0)}>
          Start over
        </button>
      </div>
      <dl className="pg-stats">
        <div>
          <dt>Shapes in the box</dt>
          <dd data-testid="box-size">{boxSize(k)}</dd>
        </div>
        <div>
          <dt>Pieces to write the list</dt>
          <dd data-testid="list-length">{listLength(k)}</dd>
        </div>
      </dl>
      <ul className="pg-words" data-testid="words">
        {TOY_WORDS.map(([w, n]) => (
          <li key={w}>
            <Bricks word={w} k={k} latest={latest} />
            <span className="pg-times">×{n}</span>
          </li>
        ))}
      </ul>
      <div className="pg-unseen">
        <p className="pg-label">Now cut a word that is not on the list</p>
        <div className="btnrow">
          {UNSEEN.map((w) => (
            <button key={w} type="button" className={w === unseen ? 'btn on' : 'btn'} aria-pressed={w === unseen} onClick={() => setUnseen(w)}>
              {w}
            </button>
          ))}
        </div>
        <p className="pg-result" data-testid="unseen">
          <Bricks word={unseen} k={k} />
          <span className="pg-times">
            {cut(unseen, k).length} {cut(unseen, k).length === 1 ? 'piece' : 'pieces'}
          </span>
        </p>
      </div>
    </Widget>
  )
}
