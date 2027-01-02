import type { PlannedItem, Skeleton } from '../content/skeleton'
import { H3 } from './H3'
import { Planned, Questions, Covers, type PlannedProps } from './Outline'

function Items({ kind, items }: { kind: PlannedProps['kind']; items?: PlannedItem[] }) {
  return items?.map((x) => (
    <Planned key={x.title} kind={kind} title={x.title}>
      {x.about}
    </Planned>
  ))
}

/** A lesson that is not written yet, drawn entirely from its skeleton data. The shell shows the title and question. */
export function SkeletonPage({ skeleton: s }: { skeleton: Skeleton }) {
  return (
    <div className="outline-page">
      <aside className="skeleton-note" role="note">
        <strong>Skeleton: not written yet</strong>
        <p>This page shows only the plan for the lesson. The sections, figures, widgets and code are still to come.</p>
      </aside>
      {s.sections.length === 0 && <p className="skeleton-empty">No sections are planned yet.</p>}
      {s.sections.map((x) => (
        <section key={x.title}>
          <H3>{x.title}</H3>
          {x.covers && x.covers.length > 0 && (
            <Covers>
              {x.covers.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </Covers>
          )}
        </section>
      ))}
      <Items kind="figure" items={s.figures} />
      <Items kind="widget" items={s.widgets} />
      <Items kind="code" items={s.code} />
      <Items kind="example" items={s.inTheWild} />
      {s.checks && s.checks.length > 0 && (
        <Questions>
          {s.checks.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </Questions>
      )}
    </div>
  )
}
