import { Suspense, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { OTHER_COURSE_PAGES, otherCourseHref } from '../content/otherCourses'
import { READING_RULE } from '../content/readingTime'
import { isSkeleton, neighbours, prereqEntries, relatedEntries } from '../content/registry'
import type { RouteEntry } from '../content/types'
import { KeyIdeasFold, KeyIdeasNav } from './KeyIdeasNav'
import { MiniToc } from './MiniToc'
import { progressStore, useProgress } from './progress'
import { SkimToggle } from './SkimToggle'
import { useSkimMode } from './skimMode'

function Crumbs({ entry }: { entry: RouteEntry }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      <span aria-hidden="true">/</span>
      <span>Course</span>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{entry.number} {entry.short ?? entry.title}</span>
    </nav>
  )
}

function RefList({ label, list, className }: { label: string; list: RouteEntry[]; className: string }) {
  if (list.length === 0) return null
  return (
    <p className={className}>
      <b>{label}</b>
      {list.map((e, i) => (
        <span key={e.path}>
          {i > 0 && ', '}
          <Link to={e.path}>{e.number} {e.title}</Link>
        </span>
      ))}
    </p>
  )
}

/** "Builds on" lists what the lesson truly needs; "Related" lists optional helpful pages. */
function Prereqs({ entry }: { entry: RouteEntry }) {
  return (
    <>
      <RefList label="Builds on:" list={prereqEntries(entry)} className="prereqs" />
      <RefList label="Related:" list={relatedEntries(entry)} className="prereqs related" />
    </>
  )
}

function Background({ entry }: { entry: RouteEntry }) {
  const list = (entry.background ?? []).filter((k) => k in OTHER_COURSE_PAGES)
  if (list.length === 0) return null
  return (
    <aside className="used-in used-in-cv" aria-label="Background in other courses">
      <h4>Background in other courses</h4>
      <ul>
        {list.map((k) => (
          <li key={k}>
            <a href={otherCourseHref(k)}>{OTHER_COURSE_PAGES[k]}</a>
          </li>
        ))}
      </ul>
    </aside>
  )
}

export function PageShell({ entry }: { entry: RouteEntry }) {
  const progress = useProgress()
  const skeleton = isSkeleton(entry)
  const done = !skeleton && !!progress.done[entry.path]
  const [skimOn, setSkim] = useSkimMode()
  const skim = skimOn && !skeleton // skim mode would hide a skeleton's plan
  const { prev, next } = neighbours(entry.path)
  const Page = entry.Component

  useEffect(() => {
    progressStore.setLast(entry.path)
    const prevTitle = document.title
    document.title = `${entry.number} ${entry.title} · Frames to Spaces`
    return () => {
      document.title = prevTitle
    }
  }, [entry])

  return (
    <div className="page">
      <article className="page-main">
        <Crumbs entry={entry} />
        <header className="title-block">
          <div className="eyebrow-row">
            <p className="eyebrow">Lesson {entry.number}</p>
            {entry.minutes != null && <span className="minutes" title={READING_RULE}>≈ {entry.minutes} min</span>}
            {skeleton ? <span className="badge-outline" title="This lesson is not written yet">Skeleton</span> : <SkimToggle />}
          </div>
          <h1>{entry.title}</h1>
          {entry.chips && entry.chips.length > 0 && (
            <div className="chips">
              {entry.chips.map((c) => (
                <span key={c} className="chip">{c}</span>
              ))}
            </div>
          )}
          {entry.goal && <p className="goal">{entry.goal}</p>}
          <Prereqs entry={entry} />
          <div className="title-rule" aria-hidden="true" />
        </header>

        <KeyIdeasFold />
        {skim && (
          <div className="skim-notice" role="note">
            <p>Skim mode: showing headings, key ideas, figures and checks.</p>
            <button type="button" className="btn" onClick={() => setSkim(false)}>Show the full lesson</button>
          </div>
        )}
        <div className="prose" data-skim={skim ? 'on' : undefined}>
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Page />
          </Suspense>
        </div>

        <Background entry={entry} />

        {!skeleton && (
          <div className="done-row">
            <button type="button" className={done ? 'done-btn is-done' : 'done-btn'} aria-pressed={done} onClick={() => progressStore.toggleDone(entry.path)}>
              <span className="box" aria-hidden="true">{done ? '✓' : ''}</span>
              {done ? 'Marked as done' : 'Mark as done'}
            </button>
          </div>
        )}

        <nav className="pager" aria-label="Previous and next">
          {prev ? (
            <Link to={prev.path} className="pager-link prev" rel="prev">
              <span className="dir">← Previous</span>
              <span className="ttl">{prev.number} {prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={next.path} className="pager-link next" rel="next">
              <span className="dir">Next →</span>
              <span className="ttl">{next.number} {next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>
      <aside className="page-toc">
        <div className="toc-stack">
          <MiniToc headings={entry.headings} />
          <KeyIdeasNav />
        </div>
      </aside>
    </div>
  )
}
