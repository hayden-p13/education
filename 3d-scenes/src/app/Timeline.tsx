import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { findEntry } from '../content/registry'
import { MILESTONES } from '../content/timeline'

export function Timeline() {
  useEffect(() => {
    const prev = document.title
    document.title = 'Timeline · Frames to Spaces'
    return () => {
      document.title = prev
    }
  }, [])
  return (
    <div className="page">
      <article className="page-main">
        <p className="eyebrow">Reference</p>
        <h1>Timeline</h1>
        <p className="lede">Milestones in turning images into 3D, from 1861 to today.</p>
        {MILESTONES.length === 0 ? (
          <aside className="skeleton-note" role="note">
            <strong>Skeleton: not written yet</strong>
            <p>Each milestone will appear here once it is checked against a primary source.</p>
          </aside>
        ) : (
          <ol className="milestones">
            {MILESTONES.map((m) => (
              <li key={m.when + m.title}>
                <p className="ms-when">{m.when}</p>
                <h2>{m.title}</h2>
                <p>{m.what}</p>
                <p>
                  {m.lesson && <Link to={m.lesson}>Lesson {findEntry(m.lesson)?.number}</Link>}
                  {m.lesson && m.href && ' · '}
                  {m.href && (
                    <a href={m.href} target="_blank" rel="noopener noreferrer">
                      Source: {new URL(m.href).hostname}
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ol>
        )}
      </article>
    </div>
  )
}
