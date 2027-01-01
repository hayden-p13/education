import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { split, visible } from '../logic/piecesReal'

const EXAMPLES: [string, string][] = [
  ['Everyday words', 'The little dog ran to the door.'],
  ['A longer word', 'My dog loves strawberries.'],
  ['A made-up word', 'flibbertigrumps'],
  ['A typo', 'See you tommorow'],
  ['A name', 'My name is Siobhan'],
  ['Old friends', 'Elizabeth met the Scarecrow'],
  ['Emoji', 'I love it 🎉'],
  ['Greek', 'Καλημέρα'],
]

export function PiecesCutter() {
  const [text, setText] = useState(EXAMPLES[0][1])
  const [numbersOnly, setNumbersOnly] = useState(false)
  const pieces = split(text)
  const count = pieces.reduce((n, p) => n + p.ids.length, 0)
  const characters = [...text].length

  return (
    <Widget id="pieces-cutter" title="The cutting machine">
      <label className="pc-label" htmlFor="pc-text">
        Type anything
      </label>
      <textarea id="pc-text" className="pc-text" rows={2} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} autoComplete="off" />
      <div className="btnrow pc-examples">
        {EXAMPLES.map(([name, value]) => (
          <button key={name} type="button" className={value === text ? 'btn on' : 'btn'} onClick={() => setText(value)}>
            {name}
          </button>
        ))}
      </div>
      <div className="btnrow pc-view" role="group" aria-label="What to show">
        <button type="button" className={numbersOnly ? 'btn' : 'btn on'} aria-pressed={!numbersOnly} onClick={() => setNumbersOnly(false)}>
          What you see
        </button>
        <button type="button" className={numbersOnly ? 'btn on' : 'btn'} aria-pressed={numbersOnly} onClick={() => setNumbersOnly(true)}>
          What the model gets
        </button>
      </div>
      <p className="pc-count" aria-live="polite">
        {characters} {characters === 1 ? 'character' : 'characters'} → <b data-testid="piece-count">{count}</b> {count === 1 ? 'piece' : 'pieces'}
      </p>
      {numbersOnly ? (
        <p className="pc-numbers" data-testid="numbers">
          {pieces.flatMap((p) => p.ids).join(', ')}
        </p>
      ) : (
        <ul className="pc-pieces" data-testid="pieces">
          {pieces.map((p, i) => (
            <li key={i} className={`pc-piece c${i % 4}`}>
              <span className="pc-t">{visible(p.text)}</span>
              <span className="pc-n">{p.ids.length > 1 ? `${p.ids.length} pieces: ${p.ids.join(' ')}` : p.ids[0]}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="pc-note">␣ marks a space. Your text stays on your device. This is a small box of pieces trained for this page; a chatbot’s cuts and numbers differ.</p>
    </Widget>
  )
}
