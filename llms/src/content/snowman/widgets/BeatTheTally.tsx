import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { QUIZ_BACK, ROUNDS, tallyGuess, wordsOf, type Round } from '../logic/quiz'
import { choices, model, table } from '../logic/tally'

/** The sentence with the gap. After a guess it marks the clue and the words the tally looked at. */
function Sentence({ round, shown }: { round: Round; shown: boolean }) {
  const { before, clue, answer } = round
  if (!shown) return <p className="bubble">{before} <span className="gap">?</span></p>
  const seen = before.split(' ').slice(-QUIZ_BACK).join(' ')
  const head = before.slice(0, before.length - seen.length)
  const at = head.indexOf(clue)
  return (
    <p className="bubble">
      {at < 0 ? head : <>{head.slice(0, at)}<span className="clue">{clue}</span>{head.slice(at + clue.length)}</>}
      <span className="w looked">{seen}</span> <b className="gap filled">{answer}</b>
    </p>
  )
}

export function BeatTheTally() {
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState({ you: 0, tally: 0 })
  const [over, setOver] = useState(false)
  const round = ROUNDS[at]
  const guess = tallyGuess(round)

  const pick = (word: string) => {
    if (picked) return
    setPicked(word)
    setScore((s) => ({ you: s.you + Number(word === round.answer), tally: s.tally + Number(guess === round.answer) }))
  }
  const next = () => {
    if (at + 1 === ROUNDS.length) return setOver(true)
    setAt(at + 1)
    setPicked(null)
  }
  const again = () => {
    setAt(0)
    setPicked(null)
    setScore({ you: 0, tally: 0 })
    setOver(false)
  }

  const list = choices(model, wordsOf(round.before), QUIZ_BACK)
  const rows = table(list, 3).filter((r) => r.word !== null)

  return (
    <Widget id="beat-the-tally" title="Guess the last word before the tally does">
      <p className="quiz-score">
        <span>You <b data-testid="you">{score.you}</b></span>
        <span>Tally <b data-testid="tally">{score.tally}</b></span>
        <span className="quiz-at">{over ? `${ROUNDS.length} sentences done` : `Sentence ${at + 1} of ${ROUNDS.length}`}</span>
      </p>

      {over ? (
        <div className="quiz-end" data-testid="quiz-end">
          <p>
            You got <b>{score.you}</b> of {ROUNDS.length}. The tally got <b>{score.tally}</b>.
          </p>
          <p>
            You could use the whole sentence and what you know about phones, towels and dogs. The tally had only the last two words and its count.
          </p>
          <button type="button" className="btn" onClick={again}>
            Play again
          </button>
        </div>
      ) : (
        <>
          <Sentence round={round} shown={picked !== null} />
          <div className="options" role="group" aria-label="Your guess">
            {round.options.map((o) => {
              const state = picked === null ? '' : o === round.answer ? ' right' : o === picked ? ' wrong' : ''
              return (
                <button key={o} type="button" className={'btn option' + state} aria-pressed={o === picked} disabled={picked !== null && o !== picked && o !== round.answer} onClick={() => pick(o)}>
                  {o}
                  {picked !== null && o === round.answer && <span aria-hidden="true"> ✓</span>}
                </button>
              )
            })}
          </div>
          <div className="reveal" aria-live="polite">
            {picked === null && <p className="reveal-count">Tap the word you think the writer had in mind.</p>}
            {picked !== null && (
              <>
                <p>
                  <b>{picked === round.answer ? 'You got it.' : `The writer had “${round.answer}” in mind.`}</b> The tally saw only the marked
                  words, “{round.before.split(' ').slice(-QUIZ_BACK).join(' ')}”, and said <b>“{guess}”</b>
                  {guess === round.answer ? ', which is right.' : '.'}
                </p>
                <p className="reveal-count">
                  What followed them in its text: {rows.map((r) => `${r.word === '.' ? 'end of sentence' : r.word} ${r.count}×`).join(', ')}
                  {list.length > rows.length ? ', and others' : ''}.
                </p>
                <button type="button" className="btn" onClick={next}>
                  {at + 1 === ROUNDS.length ? 'See the score' : 'Next sentence'}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </Widget>
  )
}
