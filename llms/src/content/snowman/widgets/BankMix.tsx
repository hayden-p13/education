import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { canSee, mixed, SENTENCES_5 } from '../logic/look'

const MOST = 80

/** Mix the real numbers for "bank" with a clue's, and see which words it then sits closest to. */
export function BankMix() {
  const [pick, setPick] = useState(0)
  const [share, setShare] = useState(0)
  const s = SENTENCES_5[pick]
  const sees = canSee(s)
  const now = mixed(s, share)
  const bank = s.words.indexOf('bank')

  return (
    <Widget id="bank-mix" title="Which bank is it?">
      <div className="btnrow" role="group" aria-label="Pick a sentence">
        {SENTENCES_5.map((x, i) => (
          <button
            key={x.id}
            type="button"
            className={i === pick ? 'btn on' : 'btn'}
            aria-pressed={i === pick}
            onClick={() => {
              setPick(i)
              setShare(0)
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      <p className="bank-sentence" data-testid="bank-sentence">
        {s.words.map((w, i) => (
          <span key={i}>
            <span className={i === bank ? 'bank-word' : w === s.clue ? 'bank-clue' : i > bank ? 'bank-later' : undefined}>{w}</span>{' '}
          </span>
        ))}
      </p>
      <label className="bank-label" htmlFor="bank-share">
        How much “bank” takes from “{s.clue}”: <b data-testid="bank-share">{share}%</b>
      </label>
      <input id="bank-share" type="range" min={0} max={MOST} step={10} value={share} onChange={(e) => setShare(Number(e.target.value))} />
      <p className="bank-ends" aria-hidden="true">
        <span>only itself</span>
        <span>mostly from “{s.clue}”</span>
      </p>
      <p className="bank-k">The words “bank” is now closest to</p>
      <ol className="bank-near" data-testid="bank-near" aria-live="polite">
        {now.near.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ol>
      <p className="bank-k">How alike “bank” is now to</p>
      <dl className="bank-bars">
        {(['river', 'money'] as const).map((w) => (
          <div key={w}>
            <dt>{w}</dt>
            <dd>
              <span data-testid={`bank-${w}`} style={{ width: `${now[w] * 100}%` }} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="bank-status" data-testid="bank-status" aria-live="polite">
        {!sees ? (
          <>
            <b>“river” comes after “bank”, so “bank” cannot look at it.</b> Move the slider: nothing changes. A later word can look
            back and see both.
          </>
        ) : share === 0 ? (
          'This is “bank” before it has looked at anything.'
        ) : (
          `“bank” has taken ${share}% from “${s.clue}” and kept the rest of itself.`
        )}
      </p>
      <p className="lb-note">
        The word numbers are real, from GloVe (lesson 3). You set the share. A real model works out its own shares, and changes the
        numbers in other ways too.
      </p>
    </Widget>
  )
}
