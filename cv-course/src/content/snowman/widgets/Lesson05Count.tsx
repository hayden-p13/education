import { useMemo, useState } from 'react'
import { Widget } from '../../../components/Widget'
import { applePair, GAPS, patches } from '../logic/masks'
import { MW, outline } from '../logic/masksPicture'
import { Pixels } from './Lesson05Pixels'

const middle = (cells: number[]) => ({
  x: cells.reduce((s, i) => s + (i % MW), 0) / cells.length + 0.5,
  y: cells.reduce((s, i) => s + Math.floor(i / MW), 0) / cells.length + 1.5,
})

export function CountApples() {
  const [each, setEach] = useState(false)
  const [gap, setGap] = useState(GAPS.start)
  const { picture, first, second } = useMemo(() => applePair(gap), [gap])
  const both = useMemo(() => [...first, ...second], [first, second])
  const masks = each ? [first, second] : [both]
  const count = each ? 2 : patches(both)

  return (
    <Widget id="count-apples" title="Count the apples from the marked pixels">
      <p className="l5-toy">Hand-made again, not a real model: the marks were set in advance, with small mistakes where the apples meet.</p>
      <div className="btnrow l5-row" role="group" aria-label="What each pixel is called">
        {[false, true].map((v) => (
          <button key={String(v)} type="button" className={each === v ? 'btn on' : 'btn'} aria-pressed={each === v} onClick={() => setEach(v)}>
            {v ? '“Apple 1” and “apple 2”' : 'All “apple”'}
          </button>
        ))}
      </div>
      <div className="l5-lab">
        <figure>
          <Pixels picture={picture} label={`Two red apples ${gap < 0 ? 'overlapping' : gap === 0 ? 'touching' : 'apart'} on a wooden table.`} />
          <figcaption>The photo</figcaption>
        </figure>
        <figure>
          <Pixels picture={picture} label={each ? 'Each apple’s marked pixels, outlined in its own color and numbered 1 and 2.' : `The marked pixels, outlined in one color, in ${count === 1 ? 'one patch' : 'two patches'}.`}>
            {masks.map((m, k) => (
              <g key={k}>
                <path className="l5-ring-halo" d={outline(new Set(m))} />
                <path className={`l5-ring l5-ring-${k}`} d={outline(new Set(m))} />
                {each && (
                  <text className="l5-num" {...middle(m)} textAnchor="middle">
                    {k + 1}
                  </text>
                )}
              </g>
            ))}
          </Pixels>
          <figcaption aria-live="polite" data-testid="l5-apples">
            Apples counted: <b>{count}</b>.{' '}
            {each ? `Apple 1 has ${first.length} pixels, apple 2 has ${second.length}.` : `${count === 1 ? 'One patch' : 'Two patches'} of “apple”, ${both.length} pixels in all.`}
          </figcaption>
        </figure>
      </div>
      <label className="l5-slide">
        <span>Move the apples</span>
        <span className="l5-ends">
          <span>Overlapping</span>
          <input type="range" min={GAPS.min} max={GAPS.max} step={1} value={gap} onChange={(e) => setGap(Number(e.target.value))} aria-valuetext={gap < 0 ? 'overlapping' : gap === 0 ? 'just touching' : 'apart'} />
          <span>Apart</span>
        </span>
      </label>
    </Widget>
  )
}
