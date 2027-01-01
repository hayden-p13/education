import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { bare, canAnswer, choicesOf, keep, letGo, start, swap, wordsOf, type Story } from '../logic/note'

/** Be the program: words go by one at a time, and only the note is left. */
export function NoteGame({ story }: { story: Story }) {
  const [state, setState] = useState(start)
  const words = wordsOf(story)
  const choices = choicesOf(story)
  const over = state.at >= choices.length
  const full = state.note.length >= story.size
  // the little words that went by on their own around the one on show
  const before = over ? [] : words.slice(state.at === 0 ? 0 : choices[state.at - 1] + 1, choices[state.at])
  const slots = Array.from({ length: story.size }, (_, i) => state.note[i])
  const answered = story.questions.filter((q) => canAnswer(story, state.note, q)).length

  return (
    <Widget id={story.id} title={story.title}>
      {!over ? (
        <>
          <p className="ng-count">
            Word {state.at + 1} of {choices.length} to decide. Little words in gray pass on their own.
          </p>
          <p className="ng-word" data-testid={`${story.id}-word`} aria-live="polite">
            <span className="ng-little">{before.join(' ')}</span> <span className="ng-now">{words[choices[state.at]]}</span>
          </p>
          <div className="btnrow ng-actions">
            <button type="button" className="btn on" disabled={full} onClick={() => setState(keep(story, state))}>
              Keep it
            </button>
            <button type="button" className="btn" onClick={() => setState(letGo(story, state))}>
              Let it go
            </button>
          </div>
        </>
      ) : (
        <p className="ng-over">The story is gone. All that is left of it is your note.</p>
      )}

      <p className="ng-label">
        Your note: {state.note.length} of {story.size} places used
      </p>
      <ul className={full && !over ? 'ng-note full' : 'ng-note'} data-testid={`${story.id}-note`}>
        {slots.map((p, i) => (
          <li key={i}>
            {p === undefined ? (
              <span className="ng-empty" />
            ) : over || !full ? (
              <span className="ng-kept">{bare(words[p])}</span>
            ) : (
              <button type="button" className="ng-kept" aria-label={`Replace ${bare(words[p])} with the new word`} onClick={() => setState(swap(story, state, p))}>
                {bare(words[p])} <span aria-hidden="true">⇄</span>
              </button>
            )}
          </li>
        ))}
      </ul>
      {!over && (
        <p className="ng-hint" aria-live="polite">
          {full ? <b>No room left. Tap a word on the note to swap in the new one, or let the new one go.</b> : 'Kept words go here.'}
        </p>
      )}

      {over && (
        <div data-testid={`${story.id}-results`}>
          <p>
            Now the questions. Your note holds the answer to <b>{answered}</b> of {story.questions.length}.
          </p>
          <ul className="ng-questions">
            {story.questions.map((q) => {
              const ok = canAnswer(story, state.note, q)
              return (
                <li key={q.ask} className={ok ? 'ok' : 'lost'}>
                  <span>{q.ask}</span>
                  <b>{ok ? `✓ ${q.key}` : '✗ not on your note'}</b>
                </li>
              )
            })}
          </ul>
          <details className="ng-story">
            <summary>Read the story again</summary>
            <p>{story.text}</p>
          </details>
        </div>
      )}

      <div className="btnrow">
        <button type="button" className="btn" disabled={state.at === 0} onClick={() => setState(start)}>
          Start over
        </button>
      </div>
    </Widget>
  )
}
