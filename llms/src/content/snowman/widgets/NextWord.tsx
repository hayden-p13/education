import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { RUNS_OUT } from '../logic/demo'
import { choices, contextOf, END, finish, isCopy, model, percent, show, START, table, total, type Back, type Choice } from '../logic/tally'

const BACKS: Back[] = [1, 2, 3]

const times = (n: number) => (n === 1 ? 'once' : `${n} times`)
const quote = (words: string[]) => `“${words.join(' ')}”`

/** The sentence so far, with the words the model is looking at marked. */
function Bubble({ words, seen }: { words: string[]; seen: number }) {
  const from = words.length - seen
  const starts = (i: number) => i === 0 || words[i - 1] === END
  return (
    <p className="bubble" data-testid="message" aria-live="polite">
      {words.length === 0 && <span className="bubble-empty">Tap a word below to start.</span>}
      {words.map((w, i) =>
        w === END ? (
          <span key={i}>.</span>
        ) : (
          <span key={i}>
            {i > 0 && ' '}
            <span className={i >= from ? 'w looked' : 'w'}>{starts(i) ? w[0].toUpperCase() + w.slice(1) : w}</span>
          </span>
        ),
      )}
      <span className="caret" aria-hidden="true" />
    </p>
  )
}

export function NextWord() {
  const [history, setHistory] = useState<string[][]>([[]])
  const [back, setBack] = useState<Back>(1)
  const [all, setAll] = useState(false)
  const [finished, setFinished] = useState(false)
  const words = history[history.length - 1]

  const add = (next: string[], byChance = false) => {
    setHistory([...history, next])
    setAll(false)
    setFinished(byChance)
  }

  const context = contextOf(words, back)
  const atStart = context.length === 1 && context[0] === START
  const looked = context.filter((w) => w !== START)
  const list = choices(model, words, back)
  const sum = total(list)
  const rows = all ? table(list, list.length) : table(list)
  const fallback = [...BACKS].reverse().find((b) => b < back && choices(model, words, b).length)
  const done = words.at(-1) === END

  let status: string
  if (atStart) status = `A new sentence: there is nothing to look back at yet, so all three settings agree. Its sentences start like this:`
  else if (!list.length) status = `It has never read ${quote(looked)}, those words in that order, so it has nothing to suggest.`
  else {
    const where = context[0] === START ? ' at the start of a sentence' : ''
    status = `It looks at ${quote(looked)}${where}. It has read that ${times(sum)}. What came next:`
  }

  return (
    <Widget id="next-word" title="Write a message, one word at a time">
      <Bubble words={words} seen={looked.length} />

      <p className="nw-label" id="nw-back">How many words back it looks, and how often it has read them</p>
      <div className="backs" role="group" aria-labelledby="nw-back">
        {BACKS.map((b) => {
          const n = total(choices(model, words, b))
          return (
            <button key={b} type="button" className={b === back ? 'btn on' : 'btn'} aria-pressed={b === back} onClick={() => setBack(b)}>
              <b>{b === 1 ? '1 word' : `${b} words`}</b>
              <span data-testid={`seen-${b}`}>{atStart ? ' ' : n === 0 ? 'never seen' : `seen ${n}×`}</span>
            </button>
          )
        })}
      </div>

      <p className="nw-status" data-testid="status" aria-live="polite">{status}</p>

      {list.length > 0 ? (
        <>
          <ol className={all ? 'choices all' : 'choices'} aria-label="Suggested next words">
            {rows.map((r) =>
              r.word === null ? (
                <li key="rest" className="choice rest">
                  <button type="button" onClick={() => setAll(true)}>
                    <span className="word">{list.length - (rows.length - 1)} other words: show them</span>
                    <span className="pct">{percent(r.count, sum)}</span>
                  </button>
                </li>
              ) : (
                <li key={r.word} className="choice">
                  <button type="button" data-word={r.word} onClick={() => add([...words, r.word!])} aria-label={`Add ${r.word === END ? 'a full stop' : r.word}, ${percent(r.count, sum)}`}>
                    <span className="bar" style={{ width: `${(100 * r.count) / sum}%` }} aria-hidden="true" />
                    <span className="word">{r.word === END ? <>. <small>end the sentence</small></> : atStart ? show([r.word]) : r.word}</span>
                    <span className="pct">
                      {percent(r.count, sum)}
                    </span>
                  </button>
                </li>
              ),
            )}
          </ol>
          <SumNote list={list} />
        </>
      ) : (
        <div className="stuck" data-testid="stuck">
          <p>
            <b>It has run out.</b>
          </p>
          {fallback && (
            <button type="button" className="btn" onClick={() => setBack(fallback)}>
              Look back only {fallback === 1 ? '1 word' : `${fallback} words`}
            </button>
          )}
        </div>
      )}

      <div className="btnrow nw-actions">
        <button type="button" className="btn" disabled={done || !list.length} onClick={() => add(finish(model, words, back, Math.random), true)}>
          Let it finish
        </button>
        <button type="button" className="btn" disabled={history.length === 1} onClick={() => { setHistory(history.slice(0, -1)); setFinished(false); setAll(false) }}>
          Undo
        </button>
        <button type="button" className="btn" disabled={history.length === 1} onClick={() => { setHistory([[]]); setFinished(false); setAll(false) }}>
          Start over
        </button>
        <button type="button" className="btn" onClick={() => { add([...RUNS_OUT]); setBack(3) }}>
          Show me where it gets stuck
        </button>
      </div>

      <p className="sum-note">“Let it finish” picks each next word at random, choosing likelier words more often.</p>

      {done && (
        <p className="copy-note" data-testid="copy-note">
          {isCopy(model, words)
            ? 'Word for word, that last sentence is already in its text.'
            : 'That last sentence is nowhere in its text. It was stitched together from shorter runs of words.'}
        </p>
      )}
      {finished && !done && <p className="copy-note">It stopped before the end of the sentence.</p>}
    </Widget>
  )
}

function SumNote({ list }: { list: Choice[] }) {
  return (
    <p className="sum-note">
      {list.length === 1 ? 'Only one word ever followed, so it gets the whole 100%.' : `${list.length} different words have followed. Together they make 100%, give or take rounding.`}
    </p>
  )
}
