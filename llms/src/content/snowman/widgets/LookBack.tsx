import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { ANSWER, ASKED, LOOK_WORDS, LOOKS } from '../logic/look'

/** First guess where "he" looks, then tap any word to see where it looks. Hand-made shares. */
export function LookBack() {
  const [guess, setGuess] = useState<number | null>(null)
  const [at, setAt] = useState<number | null>(null)
  const row = at === null ? null : LOOKS[at]
  const tap = (i: number) => {
    if (guess === null) {
      // "he" itself is the word being asked about, so it cannot be the guess
      if (i === ASKED) return
      setGuess(i)
      setAt(ASKED)
    } else setAt(i)
  }

  return (
    <Widget id="look-back" title="Where does “he” look?">
      <p className="lb-status" data-testid="look-status" aria-live="polite">
        {guess === null || at === null ? (
          <>
            Which word should <b>“{LOOK_WORDS[ASKED]}”</b> take the most from? Tap your guess.
          </>
        ) : (
          <>
            What <b>“{LOOK_WORDS[at]}”</b> takes from itself and the words before it. Darker means it takes more.
          </>
        )}
      </p>
      <ul className="lb-words">
        {LOOK_WORDS.map((w, i) => {
          const share = row?.[i] ?? 0
          const later = at !== null && i > at
          const asked = guess === null && i === ASKED
          return (
            <li key={i}>
              <button type="button" className={`lb-word${i === at || asked ? ' self' : ''}${later ? ' later' : ''}`} aria-pressed={i === at} onClick={() => tap(i)}>
                <span className="lb-fill" style={{ opacity: share / 100 }} aria-hidden="true" />
                <span className="lb-text">{w}</span>
                <span className="lb-share">{at === null ? ' ' : later ? 'later' : share ? `${share}%` : ' '}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {guess !== null && (
        <>
          <p className="lb-guess" data-testid="look-guess">
            {guess === ANSWER
              ? 'You picked “dog”, and so did we.'
              : guess > ASKED
                ? `You picked “${LOOK_WORDS[guess]}”. It comes after “he”, so “he” cannot take anything from it. We gave “dog” the most.`
                : `You picked “${LOOK_WORDS[guess]}”. We gave “dog” the most.`}{' '}
            Now tap other words.
          </p>
          <div className="btnrow">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setGuess(null)
                setAt(null)
              }}
            >
              Guess again
            </button>
          </div>
        </>
      )}
      <p className="lb-note">A hand-made illustration: we chose these shares to show the idea. They do not come from a real model.</p>
    </Widget>
  )
}
