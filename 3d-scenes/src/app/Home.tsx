import { Link } from 'react-router-dom'
import { COURSE, PARTS } from '../content/course'
import { allEntries, findEntry, isSkeleton } from '../content/registry'
import { HeroMotif } from './HeroMotif'
import { ProgressRing } from './ProgressRing'
import { courseProgress, useProgress } from './progress'

const REFERENCE = [
  { to: '/timeline', title: 'Timeline', text: 'Milestones from 1861 to today.' },
  { to: '/glossary', title: 'Glossary', text: 'Every term the course defines, in one line.' },
  { to: '/intuitions', title: 'Intuitions', text: 'The named mental models and how they build on each other.' },
]

export function Home() {
  const progress = useProgress()
  const total = courseProgress(progress)
  const last = progress.last ? findEntry(progress.last) : undefined
  const firstUndone = allEntries.find((e) => !progress.done[e.path] || isSkeleton(e))
  const target = last ?? allEntries[0]
  const written = allEntries.filter((e) => !isSkeleton(e)).length

  return (
    <div className="home">
      <section className="hero">
        <p className="eyebrow">{COURSE.kicker}</p>
        <h1>Frames <span className="to">to</span> Spaces</h1>
        <p className="lede">{COURSE.blurb}</p>
        <div className="hero-cta">
          <Link to={target.path} className="cta">{last ? 'Continue reading' : 'Start with lesson 01'}</Link>
          <span className="hero-stat">
            <ProgressRing done={total.done} total={total.total} size={34} />
            <span>{total.done} of {total.total} lessons done</span>
          </span>
        </div>
        <HeroMotif />
        <p className="motif-cap">film a room, rebuild it, ask for changes</p>
      </section>

      <section className="continue" aria-label="Continue where you left off">
        <div>
          <p className="k">{last ? 'Continue where you left off' : 'Start here'}</p>
          <p className="ct">{target.number} · {target.title}</p>
          {target.goal && <p className="cg">{target.goal}</p>}
        </div>
        <div className="continue-actions">
          <Link to={target.path} className="cta">{last ? 'Resume' : 'Begin'}</Link>
          {last && firstUndone && firstUndone.path !== last.path && (
            <Link to={firstUndone.path} className="ghost">Next unfinished: {firstUndone.number} {firstUndone.short ?? firstUndone.title}</Link>
          )}
        </div>
      </section>

      <section aria-labelledby="map-h">
        <div className="sec-head">
          <h2 id="map-h">Course map</h2>
          <p>
            Twenty lessons in six parts. You film a living room and a bedroom on a phone, rebuild them, then ask for changes.
            {written === 0 ? ' No lesson is written yet; every page is a skeleton.' : written < allEntries.length ? ` ${written} of ${allEntries.length} lessons are written; the rest are skeletons.` : ''}
          </p>
        </div>
        {PARTS.map(({ part, label }) => (
          <div key={part}>
            <div className="part-head">
              <span>Part {part}</span>
              <h3>{label}</h3>
            </div>
            <ol className="map">
              {allEntries.filter((e) => e.part === part).map((e) => {
                const done = !isSkeleton(e) && !!progress.done[e.path]
                return (
                  <li key={e.path}>
                    <Link to={e.path} className={`map-card${done ? ' is-done' : ''}`}>
                      <span className="mc-top">
                        <span className="mc-num">{e.number}</span>
                        {done ? <span className="mc-done">✓ done</span> : isSkeleton(e) && <span className="mc-outline">Skeleton</span>}
                      </span>
                      <strong>{e.title}</strong>
                      {e.minutes != null && <span className="mc-min">≈ {e.minutes} min</span>}
                      {e.chips?.[0] && <span className="chip">{e.chips[0]}</span>}
                      {e.goal && <span className="mc-goal">{e.goal}</span>}
                    </Link>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </section>

      <section aria-labelledby="ref-h">
        <div className="sec-head">
          <h2 id="ref-h">Reference</h2>
        </div>
        <div className="deep-grid">
          {REFERENCE.map((r) => (
            <Link key={r.to} to={r.to} className="deep-card">
              <strong>{r.title}</strong>
              <span className="d">{r.text}</span>
              <span className="go">Open →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
