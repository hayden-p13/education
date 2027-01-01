import './explainOutLoud.css'

export type Explain = {
  /** About a minute of speech, 80 to 130 words. */
  say: string
  /** Something to do with hands, eyes or things in the room; it has to work over a phone call. */
  tryIt: string
  /** One or two likely questions, each with a two-sentence spoken answer. One covers where the analogy breaks. */
  asks: { q: string; a: string }[]
  /** One sentence. */
  remember: string
}

// Call this as a function, not as <Component />: the reading-time estimate then counts its words as prose.
export function explainOutLoud({ say, tryIt, asks, remember }: Explain) {
  return (
    <div className="explain">
      <h4>Say it</h4>
      <p data-part="say">{say}</p>
      <h4>Try it with them</h4>
      <p data-part="try">{tryIt}</p>
      <h4>If they ask</h4>
      {asks.map(({ q, a }) => (
        <div key={q} data-part="ask">
          <p className="explain-q">“{q}”</p>
          <p data-part="answer">{a}</p>
        </div>
      ))}
      <h4>If they remember one thing</h4>
      <p data-part="remember" className="explain-remember">
        {remember}
      </p>
    </div>
  )
}
