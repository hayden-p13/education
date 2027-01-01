import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { LENGTHS, looks } from '../logic/pairs'

const CELL = 8

/** One square for every time a word looks at a word: itself or an earlier one. */
export function LookPairs() {
  const [words, setWords] = useState(LENGTHS[0])
  const side = LENGTHS[LENGTHS.length - 1] * CELL

  return (
    <Widget id="look-pairs" title="How much looking is that?">
      <div className="btnrow" role="group" aria-label="Length of the text">
        {LENGTHS.map((n) => (
          <button key={n} type="button" className={n === words ? 'btn on' : 'btn'} aria-pressed={n === words} onClick={() => setWords(n)}>
            {n} words
          </button>
        ))}
      </div>
      <p className="lp-status" data-testid="pairs-status" aria-live="polite">
        {words} words make <b data-testid="pairs-count">{looks(words)}</b> looks.
      </p>
      <svg className="lp-grid" viewBox={`0 0 ${side} ${side}`} role="img" aria-label={`A triangle of ${looks(words)} squares, one for each look`}>
        {/* where the longest text would reach, so the shorter ones are seen to scale */}
        <path className="lp-room" d={`M0 0L0 ${side}L${side} ${side}Z`} />
        {Array.from({ length: words }, (_, row) =>
          Array.from({ length: row + 1 }, (_, col) => <rect key={`${row}-${col}`} x={col * CELL} y={row * CELL} width={CELL - 1} height={CELL - 1} />),
        )}
      </svg>
      <p className="lp-note">Each row is one word; its squares are the words it looks at, itself included. The dashed outline is how far 40 words reach. This is one round in one layer.</p>
    </Widget>
  )
}
