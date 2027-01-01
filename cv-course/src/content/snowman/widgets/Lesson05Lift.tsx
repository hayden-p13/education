import { useMemo, useState } from 'react'
import { Widget } from '../../../components/Widget'
import { boxOf, isIn, liftedMask, NOTHING, PART_IDS, partAt, PARTS, tap, TABLE_PICTURE, type Lift, type PartId } from '../logic/masks'
import { area, MH, MW, outline } from '../logic/masksPicture'
import { Pixels } from './Lesson05Pixels'

// The play opens with one guess already made, so there is something to look at before the first tap.
const OPENING = tap(NOTHING, 'apple')
const HELLO = 'The apple is already lifted, mistakes and all. Now tap its leaf, or something else.'

export function LiftOut() {
  const [lift, setLift] = useState<Lift>(OPENING)
  const [says, setSays] = useState(HELLO)
  const mask = useMemo(() => liftedMask(lift), [lift])
  const box = mask.size ? boxOf(mask) : null
  const rest = useMemo(() => Array.from({ length: MW * MH }, (_, i) => i).filter((i) => !mask.has(i)), [mask])

  const touch = (part: PartId | null) => {
    if (!part) return setSays('The toy has no guess for the wall or the table. Tap the apple, the mug or the glass.')
    const name = PARTS[part].tap.toLowerCase()
    const next = tap(lift, part)
    setLift(next)
    setSays(
      next.thing !== lift.thing || !lift.thing
        ? next.thing
          ? `You tapped ${name}. This is the toy’s guess at what you meant.`
          : 'Everything is back on the table.'
        : isIn(lift, part)
          ? `You tapped ${name} again, so it was taken out.`
          : `You tapped ${name}, so it was added.`,
    )
  }

  return (
    <Widget id="lift-out" title="Tap something on the table">
      <p className="l5-toy">A hand-made toy, not a real model. Every outline was written in advance, mistakes included, to look like a model’s guess.</p>
      <div className="l5-lab">
        <figure>
          <Pixels
            picture={TABLE_PICTURE}
            className="l5-tap"
            label="A drawn photo in small squares: a red apple with a stem and a green leaf, a blue mug of coffee with a handle, and a wine glass, on a wooden table. The same spots can be tapped with the buttons below."
            onTap={(x, y) => touch(partAt(x, y))}
          >
            {box && (
              <>
                <path className="l5-dim" d={area(rest)} />
                <path className="l5-halo" d={outline(mask)} />
                <path className="l5-line" d={outline(mask)} />
                <rect className="l5-box-halo" x={box.x} y={box.y} width={box.w} height={box.h} />
                <rect className="l5-box" x={box.x} y={box.y} width={box.w} height={box.h} />
              </>
            )}
          </Pixels>
          <figcaption>The photo. Solid line: the pixels lifted. Dashed: a box around them.</figcaption>
        </figure>
        <figure>
          <Pixels picture={TABLE_PICTURE} only={mask} label={box ? `The cut-out: ${mask.size} pixels on a checkered background.` : 'The cut-out: empty so far.'} />
          <figcaption data-testid="l5-count" aria-live="polite">
            {box ? (
              <>
                The cut-out: <b>{mask.size} pixels</b>. The box around it holds {box.size}.
              </>
            ) : (
              'The cut-out appears here.'
            )}
          </figcaption>
        </figure>
      </div>
      <p className="l5-says" aria-live="polite" data-testid="l5-says">{says}</p>
      <p className="l5-k">Or tap with a button</p>
      <div className="btnrow l5-row" role="group" aria-label="Tap a spot">
        {PART_IDS.map((p) => (
          <button key={p} type="button" className="btn" onClick={() => touch(p)}>
            {PARTS[p].tap}
          </button>
        ))}
        <button
          type="button"
          className="btn"
          onClick={() => {
            setLift(OPENING)
            setSays(HELLO)
          }}
        >
          Start over
        </button>
      </div>
    </Widget>
  )
}
