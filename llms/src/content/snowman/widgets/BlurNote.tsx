import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { BLUR_WORDS, shares, TAKES } from '../logic/blur'

const percent = (s: number) => (s >= 0.01 ? `${Math.round(s * 100)}%` : 'under 1%')

/** Watch a fixed-size note blur as words arrive. */
export function BlurNote() {
  const [count, setCount] = useState(1)
  const [take, setTake] = useState(TAKES[1].take)
  const note = shares(count, take)
  const done = count >= BLUR_WORDS.length

  return (
    <Widget id="blur-note" title="Watch a note blur">
      <p className="ng-label">How much of the note each new word takes</p>
      <div className="btnrow" role="group" aria-label="How much of the note each new word takes">
        {TAKES.map((t) => (
          <button key={t.name} type="button" className={t.take === take ? 'btn on' : 'btn'} aria-pressed={t.take === take} onClick={() => setTake(t.take)}>
            {t.name}
          </button>
        ))}
      </div>
      <div className="btnrow">
        <button type="button" className="btn on" disabled={done} onClick={() => setCount(count + 1)}>
          Next word
        </button>
        <button type="button" className="btn" disabled={done} onClick={() => setCount(BLUR_WORDS.length)}>
          Read to the end
        </button>
        <button type="button" className="btn" disabled={count === 1} onClick={() => setCount(1)}>
          Back to the start
        </button>
      </div>
      <p className="bl-status" data-testid="blur-status" aria-live="polite">
        The first word, “{BLUR_WORDS[0]}”, now holds <b data-testid="blur-first">{percent(note.words[0])}</b> of the note.
      </p>
      <ol className="bl-bars" aria-label="How much of the note each word holds">
        {note.words.map((s, i) => (
          <li key={i}>
            <span className="bl-word">{BLUR_WORDS[i]}</span>
            <span className="bl-track" aria-hidden="true">
              <span style={{ width: `${s * 100}%` }} />
            </span>
            <span className="bl-share">{percent(s)}</span>
          </li>
        ))}
        <li className="bl-blank">
          <span className="bl-word">still blank</span>
          <span className="bl-track" aria-hidden="true">
            <span style={{ width: `${note.blank * 100}%` }} />
          </span>
          <span className="bl-share" data-testid="blur-blank">
            {percent(note.blank)}
          </span>
        </li>
      </ol>
      <p className="bl-note">A simplified illustration: a real program mixes its numbers in more tangled ways. The shares here are calculated.</p>
    </Widget>
  )
}
