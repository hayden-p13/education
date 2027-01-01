import { useMemo, useState } from 'react'
import { Slider } from '../../../components/Inputs'
import { Widget } from '../../../components/Widget'
import { addGrain, SCENE } from '../logic/scene'
import { responseMap, smooth, strengths, type StencilKind } from '../logic/stencil'
import { Photo, ResponseMap } from './PixelImage'

const QUESTIONS: { value: StencilKind; label: string; grid: string[] }[] = [
  { value: 'across', label: 'Left against right', grid: ['−', '', '+', '−', '', '+', '−', '', '+'] },
  { value: 'down', label: 'Top against bottom', grid: ['−', '−', '−', '', '', '', '+', '+', '+'] },
  { value: 'average', label: 'Average the nine', grid: ['+', '+', '+', '+', '+', '+', '+', '+', '+'] },
]
const SMOOTHING = [
  { passes: 0, label: 'Not at all' },
  { passes: 1, label: 'A little' },
  { passes: 6, label: 'A lot' },
]

function verdict(kind: StencilKind, grain: number, passes: number): string {
  if (kind === 'average')
    return 'This stencil does not look for change. It replaces each number with the average of the nine around it, so it gives back a softer photo. This is what “smooth the photo first” does before an edge stencil runs.'
  if (kind === 'down')
    return `This one compares top with bottom, so it finds the tops and bottoms of the plate and apple. The boxes still measure the edges that run from top to bottom, which it sees only weakly.${grain ? ' Much of what the boxes show now comes from grain.' : ' The shadow’s edge still gets a small number because it runs at a slant.'}`
  if (grain === 0) {
    if (passes >= 6) return 'Strong smoothing turns every edge wide and weak, so even spots near an edge now answer. The shadow’s edge is still there.'
    return passes ? 'A little smoothing softens every edge. The shadow’s edge stays.' : 'A clean photo. Bare cloth answers 0. Now turn up the grain.'
  }
  if (passes === 0) return 'Grain makes bare cloth answer too, though there is nothing there. It also pushes the edge numbers up or down. Try smoothing first.'
  if (passes >= 6) return 'The grain is nearly gone, but the real edges have turned wide and weak too. The shadow’s edge is still there.'
  return 'Much of the false response from grain is gone. The shadow is still clearly an edge to the stencil.'
}

export function GrainLab() {
  const [kind, setKind] = useState<StencilKind>('across')
  const [grain, setGrain] = useState(0)
  const [passes, setPasses] = useState(0)
  const seen = useMemo(() => smooth(addGrain(SCENE, grain), passes), [grain, passes])
  const map = useMemo(() => responseMap(seen, kind), [seen, kind])
  const s = strengths(map)

  return (
    <Widget id="grain-lab" title="Change the question, then spoil the photo">
      <p className="lab-label">The stencil</p>
      <div className="sten-list" role="group" aria-label="The stencil">
        {QUESTIONS.map((q) => (
          <button key={q.value} type="button" className={kind === q.value ? 'sten-btn on' : 'sten-btn'} aria-pressed={kind === q.value} onClick={() => setKind(q.value)}>
            <span className="mini" aria-hidden="true">
              {q.grid.map((c, i) => (
                <i key={i} className={c === '+' ? 'plus' : c === '−' ? 'minus' : ''}>
                  {c}
                </i>
              ))}
            </span>
            {q.label}
          </button>
        ))}
      </div>
      <div className="controls">
        <Slider label="Grain, as in a dim photo" min={0} max={12} step={1} value={grain} onChange={setGrain} />
      </div>
      <p className="lab-label">Smooth the photo first (with the averaging stencil)</p>
      <div className="btnrow" role="group" aria-label="Smooth the photo first">
        {SMOOTHING.map((m) => (
          <button key={m.passes} type="button" className={passes === m.passes ? 'btn on' : 'btn'} aria-pressed={passes === m.passes} onClick={() => setPasses(m.passes)}>
            {m.label}
          </button>
        ))}
      </div>
      <div className="pair">
        <figure>
          <Photo img={seen} label={`The photo the stencil sees, with grain ${grain} and ${passes ? 'smoothing' : 'no smoothing'}.`} />
          <figcaption>What the stencil looks at</figcaption>
        </figure>
        <figure>
          {kind === 'average' ? <Photo img={map} label="The smoothed photo." /> : <ResponseMap map={map} label="The response at every spot." />}
          <figcaption>What it gives back</figcaption>
        </figure>
      </div>
      {kind !== 'average' && (
        <>
          <p className="lab-label">Strength of the response (minus signs dropped)</p>
          <dl className="strengths">
            <div>
              <dt>Plate’s left rim</dt>
              <dd data-testid="s-plate">{Math.round(s.plate)}</dd>
            </div>
            <div>
              <dt>Shadow’s edge</dt>
              <dd data-testid="s-shadow">{Math.round(s.shadow)}</dd>
            </div>
            <div>
              <dt>Bare cloth, biggest anywhere</dt>
              <dd data-testid="s-bare">{Math.round(s.bare)}</dd>
            </div>
          </dl>
        </>
      )}
      <p className="lab-note" aria-live="polite">
        {verdict(kind, grain, passes)}
      </p>
    </Widget>
  )
}
