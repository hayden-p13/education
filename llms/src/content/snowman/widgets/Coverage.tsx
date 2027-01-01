import { Fig } from '../../../components/Fig'
import { NEW_SENTENCES } from '../logic/corpus'
import { COVERAGE } from '../logic/coverageNumbers'

/** How often the model has seen the last 1, 2 or 3 words before, in writing it did not learn from. */
export function Coverage() {
  return (
    <Fig
      id="coverage"
      caption={`Measured word by word on ${NEW_SENTENCES.length} new sentences that are not in its text. Every word in them is one it has read; only the order is new.`}
    >
      <div className="cover" role="img" aria-label={COVERAGE.map((c) => `Looking ${c.back} back: ${c.percent}%`).join('. ')}>
        <p className="cover-title">How often has it seen the last words before?</p>
        {COVERAGE.map((c) => (
          <div key={c.back} className="cover-row">
            <span className="k">{c.back === 1 ? '1 word' : `${c.back} words`}</span>
            <span className="track">
              <span style={{ width: `${c.percent}%` }} />
            </span>
            <span className="v">{c.percent}%</span>
          </div>
        ))}
      </div>
    </Fig>
  )
}
