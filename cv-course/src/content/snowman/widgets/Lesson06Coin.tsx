import { useState } from 'react'
import { Widget } from '../../../components/Widget'
import { CAMERA, COIN, coinReading, PLATE, SEEN, seenWidth, stack, STACKS, THICK } from '../logic/pinhole'

const R = seenWidth(SEEN, 0) / 2
const COIN_AT = 10.3

function Coin({ x, y }: { x: number; y: number }) {
  const r = COIN / 2
  return (
    <g>
      <circle className="l6-coin" cx={x} cy={y} r={r} />
      <circle className="l6-reed" cx={x} cy={y} r={r - 0.14} />
      <circle className="l6-coin-in" cx={x} cy={y} r={r * 0.66} />
      <text className="l6-one" x={x} y={y} textAnchor="middle" dominantBaseline="central">
        1
      </text>
    </g>
  )
}

/** The photo from straight above. It does not take the number of pancakes: nothing in it depends on that. */
function Photo({ coin }: { coin: boolean }) {
  return (
    <svg className="l6-photo" viewBox="-9 -9 21.4 18" role="img" aria-label={`A photo from straight above: a pancake with butter and syrup on a plate, a fork${coin ? ', and a coin on the table beside the plate' : ''}.`}>
      <rect className="l6-table" x="-9" y="-9" width="21.4" height="18" />
      <circle className="l6-plate" r={PLATE / 2} />
      <circle className="l6-rim" r={PLATE / 2 - 1.1} />
      <circle className="l6-cake" r={R} />
      <circle className="l6-cake-in" r={R - 0.9} />
      <path className="l6-syrup" d="M-3.6-1.2C-3-3.6 0-3.9 1.9-2.9C3.8-1.9 4.2.3 3.2 1.4C2.4 2.3 2.7 4 1.5 3.9C.4 3.8.9 2.2-.4 2.1C-2.4 2-4.1.8-3.6-1.2Z" />
      <rect className="l6-butter" x="-1.5" y="-1.7" width="2.7" height="2.5" rx="0.35" transform="rotate(14)" />
      <g className="l6-fork">
        <path d="M-8.55-4.6v2.6q0 .9.55.9t.55-.9v-2.6M-8-4.6v3.5" strokeWidth="0.22" />
        <path d="M-8-1.1V5.6" strokeWidth="0.55" />
      </g>
      {coin && (
        <g>
          {Array.from({ length: Math.round(SEEN / COIN) }, (_, i) => (
            <circle key={i} className="l6-step" cx={-R + COIN * (i + 0.5)} cy="4" r={COIN / 2 - 0.06} />
          ))}
          <Coin x={COIN_AT} y={4} />
        </g>
      )}
    </svg>
  )
}

/** The kitchen seen from the side, to scale: camera, lines of sight, plate, stack and coin. */
function Side({ n }: { n: number }) {
  const { width, height } = stack(n)
  const up = -CAMERA
  return (
    <svg className="l6-kitchen" viewBox="-10 -34 22.4 37" role="img" aria-label={`From the side: ${n === 1 ? 'one pancake' : `a stack of ${n} pancakes`} ${width.toFixed(1)} cm wide, under a camera ${CAMERA} cm above the table. The lines of sight reach the table ${SEEN} cm apart.`}>
      <path className="l6-ray" d={`M${-R} 0L0 ${up}L${R} 0`} />
      <rect className="l6-cam" x="-2.6" y={up - 2.6} width="5.2" height="2.6" rx="0.5" />
      <rect className="l6-cam" x="-0.8" y={up - 0.2} width="1.6" height="0.9" />
      <rect className="l6-wood" x="-10" y="0.45" width="22.4" height="1.4" />
      <rect className="l6-plate" x={-PLATE / 2} y="0" width={PLATE} height="0.5" rx="0.25" />
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} className="l6-layer" x={-width / 2} y={-(i + 1) * THICK} width={width} height={THICK} rx={THICK / 2} />
      ))}
      <rect className="l6-butter" x="-1.2" y={-height - 0.7} width="2.4" height="0.7" rx="0.15" />
      <rect className="l6-coin" x={COIN_AT - COIN / 2} y="0.15" width={COIN} height="0.3" rx="0.1" />
      <text className="l6-t" x="3.2" y={up - 0.8}>
        camera
      </text>
      <text className="l6-t" x={COIN_AT} y="-1" textAnchor="middle">
        coin
      </text>
    </svg>
  )
}

export function CoinPlate() {
  const [coin, setCoin] = useState(false)
  const [n, setN] = useState<number | null>(null)
  const read = Math.round(coinReading(seenWidth(SEEN, 0)))
  return (
    <Widget id="coin-plate" title="Put a coin beside the food">
      <p className="l6-k">A drawn photo, taken from straight above. How wide is this pancake?</p>
      <Photo coin={coin} />
      <div className="btnrow l6-row">
        <button type="button" className={coin ? 'btn on' : 'btn'} aria-pressed={coin} onClick={() => setCoin((v) => !v)}>
          Lay a coin on the table
        </button>
      </div>
      <p className="l6-says" aria-live="polite" data-testid="l6-ruler">
        {coin ? `${Math.round(SEEN / COIN)} coins fit across the pancake. This coin is ${COIN} cm wide, so the pancake is about ${read} cm wide.` : 'Nothing here says. It could be a tiny pancake on a doll’s plate.'}
      </p>
      <p className="l6-k">And how much food is it? Choose what is really on the plate, and watch the photo.</p>
      <div className="btnrow l6-row" role="group" aria-label="What is really on the plate">
        {STACKS.map((s) => (
          <button key={s} type="button" className={n === s ? 'btn on' : 'btn'} aria-pressed={n === s} onClick={() => setN(s)}>
            {s} {s === 1 ? 'pancake' : 'pancakes'}
          </button>
        ))}
      </div>
      {n !== null && (
        <>
          <p className="l6-says hit" aria-live="polite" data-testid="l6-stack">
            {n === 1 ? '1 pancake' : `${n} pancakes`}, each {stack(n).width.toFixed(1)} cm wide. The photo did not change at all.
          </p>
          <Side n={n} />
          <p className="l6-k">From the side, to scale.</p>
        </>
      )}
    </Widget>
  )
}
