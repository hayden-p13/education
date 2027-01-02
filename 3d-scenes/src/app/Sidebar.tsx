import { Fragment } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { COURSE, PARTS } from '../content/course'
import { allEntries, isSkeleton } from '../content/registry'
import { courseProgress, useProgress } from './progress'

/** Estimated minutes, shown muted at the right of a sidebar item. */
function Mins({ m }: { m?: number }) {
  return m == null ? <span /> : <span className="mins" aria-label={`about ${m} minutes`}>≈{m} min</span>
}

function Tick({ on }: { on: boolean }) {
  return (
    <span className={on ? 'tick on' : 'tick'} aria-hidden={!on} title={on ? 'Done' : undefined}>
      {on ? '✓' : ''}
    </span>
  )
}

export function Sidebar({ onNavigate }: { onNavigate: () => void }) {
  const progress = useProgress()
  const { done, total } = courseProgress(progress)
  return (
    <nav className="sidebar-inner" aria-label="Course outline">
      <Link to="/" className="brand" onClick={onNavigate}>
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 22 22" width="18" height="18">
            <path className="bm-grid" d="M4 8L11 4L18 8V15L11 19L4 15ZM4 8L11 12L18 8M11 12V19" />
            <path className="bm-arrow" d="M11 12L18 8" />
            <path className="bm-arrow heat" d="M11 12L4 8" />
          </svg>
        </span>
        <span>
          <span className="brand-name">{COURSE.title}</span>
          <span className="brand-sub">{COURSE.tagline}</span>
        </span>
      </Link>

      <p className="group-h">
        Course <span className="count">{done}/{total}</span>
      </p>
      <ol className="modules">
        {allEntries.map((e, i) => (
          <Fragment key={e.path}>
            {e.part !== allEntries[i - 1]?.part && (
              <li className="part-h" aria-hidden="true">
                Part {e.part} · {PARTS.find((p) => p.part === e.part)?.label}
              </li>
            )}
            <li>
              <NavLink to={e.path} className="nav-item" onClick={onNavigate}>
                <span className="n">{e.number}</span>
                <span className="t">{e.short ?? e.title}</span>
                <Mins m={e.minutes} />
                <Tick on={!isSkeleton(e) && !!progress.done[e.path]} />
              </NavLink>
            </li>
          </Fragment>
        ))}
      </ol>

      <p className="group-h">Reference</p>
      <ol className="modules">
        {[
          ['/timeline', 'Timeline'],
          ['/glossary', 'Glossary'],
          ['/intuitions', 'Intuitions'],
        ].map(([to, label]) => (
          <li key={to}>
            <NavLink to={to} className="nav-item nav-ref" onClick={onNavigate}>
              <span className="t">{label}</span>
            </NavLink>
          </li>
        ))}
      </ol>
    </nav>
  )
}
