import { useEffect, useMemo, useState } from 'react'
import { Controls, Slider, Toggle, useAnimation, Widget } from '../../../../components'
import { aabb, airUnder, box, footprint, type Vec2 } from './geometry'
import { GapCut } from './GapCut'
import { PlanView, type Handle } from './PlanView'
import { MAX_TURN, Room3D, type Gap, type Look } from './Room3D'
import { furniture, GUESSES, newItem, place, REQUESTS, runChecks, ROOM, sofa, SOFA_HOME, surfaceFor, walks, type Item, type RequestId, type World } from './scene'
import './placeInRoom.css'

const DEFAULT_TURN = 34
const SHORT: Record<RequestId, string> = { rug: 'Carpet', shelf: 'Shelf', throw: 'Blanket' }
const STEPS = ['Request', 'Action', 'Numbers', 'Checks', 'Result']
const ids = Object.keys(REQUESTS) as RequestId[]
type Moved = { x: number; z: number; yaw: number }

export function PlaceInRoom() {
  const [req, setReq] = useState<RequestId>('rug')
  const [guessing, setGuessing] = useState(false)
  const [guessNo, setGuessNo] = useState(0)
  const [scale, setScale] = useState(1)
  const [turn, setTurn] = useState(DEFAULT_TURN)
  const [moved, setMoved] = useState<Moved | null>(null)
  const [sofaAt, setSofaAt] = useState<Vec2>(SOFA_HOME)
  const [subject, setSubject] = useState<'new' | 'sofa'>('new')
  const [kept, setKept] = useState<Item[]>([])

  const anim = useAnimation({ steps: STEPS.length - 1, initial: 0, autoplay: false, intervalMs: 1500, onFrame: () => {} })
  const { t, goto, playing, pause } = anim
  useEffect(() => {
    if (playing && t === STEPS.length - 1) pause()
  }, [playing, t, pause])

  const request = REQUESTS[req]
  const guess = GUESSES[req][guessNo]
  const sofaItem = useMemo(() => sofa(sofaAt), [sofaAt])
  // A kept object of the same kind is replaced by the new request, so leave it out.
  const world: World = useMemo(() => ({ sofa: sofaItem, kept: kept.filter((k) => k.id !== req) }), [sofaItem, kept, req])

  const placed = place(req, world, scale)
  const computed = guessing ? guess.box : placed.box
  const now = moved ? box(moved.x, computed.y, moved.z, computed.w, computed.h, computed.d, moved.yaw) : computed
  const item = newItem(req, now)
  const alreadyKept = kept.find((k) => k.id === req)
  const isKept = alreadyKept !== undefined && (['x', 'y', 'z', 'w', 'd', 'yaw'] as const).every((k) => alreadyKept.box[k] === now[k])

  const showNew = t >= 2
  const sofaSelected = subject === 'sofa'
  const checks = sofaSelected ? runChecks(sofaItem, { ...world, kept: showNew ? [...world.kept, item] : world.kept }) : runChecks(item, world, surfaceFor(req, world))
  const passed = checks.every((c) => c.pass)
  const newPassed = sofaSelected ? runChecks(item, world, surfaceFor(req, world)).every((c) => c.pass) : passed
  const look: Look = t >= 3 && !newPassed ? 'bad' : t >= 4 || isKept ? 'solid' : 'ghost'
  const shownKept = kept.filter((k) => !(showNew && k.id === req))
  const items = [...furniture({ sofa: sofaItem, kept: [] }), ...shownKept]
  const fresh = showNew ? item : undefined
  const paths = walks([...items, ...(fresh ? [fresh] : [])], sofaItem)

  // How much air is under a floating carpet or the blanket, near each corner.
  const gaps: Gap[] = []
  if (fresh) {
    const below = items.flatMap((i) => i.parts)
    const { x, y, z } = fresh.box
    for (const [cx, cz] of footprint(fresh.box)) {
      // just inside the corner
      const p: Vec2 = [cx + (x - cx) * 0.06, cz + (z - cz) * 0.06]
      const air = airUnder(y, p, below)
      if (air > 0.05 && (req === 'throw' || (req === 'rug' && y - air < 0.02))) gaps.push({ x: p[0], y, z: p[1], air })
    }
  }
  // A guessed spot gets one line, for its worst corner. More would bury the picture.
  if (guessing && gaps.length > 1) gaps.splice(0, gaps.length, gaps.reduce((a, b) => (b.air > a.air ? b : a)))
  const through = fresh ? Math.max(0, Math.round((aabb(fresh.box).x1 - ROOM.x1) * 100)) : 0

  const restart = () => { setMoved(null); setSubject('new'); goto(0) }
  const pick = (id: RequestId) => { setReq(id); setGuessNo(0); restart() }
  const moveSofa = (x: number, z: number) => {
    // The box stays inside the walls. A kept blanket travels with the sofa.
    const nx = Math.max(0.36, Math.min(3.84, x))
    const nz = Math.max(0.7, Math.min(2.9, z))
    setKept((list) => list.map((k) => (k.id === 'throw' ? newItem('throw', { ...k.box, x: k.box.x + nx - sofaAt[0], z: k.box.z + nz - sofaAt[1] }) : k)))
    setSofaAt([nx, nz])
    setSubject('sofa')
    if (t < 3) goto(3)
  }
  const handles: Handle[] = [{ item: sofaItem, onMove: moveSofa }]
  if (fresh)
    handles.push({
      item: fresh,
      onMove: (x, z) => {
        setMoved({ x, z, yaw: now.yaw })
        setSubject('new')
        if (t < 3) goto(3)
      },
    })

  const sofaMoved = sofaAt[0] !== SOFA_HOME[0] || sofaAt[1] !== SOFA_HOME[1]
  const json = guessing
    ? `{ "object": "${request.action.object}",\n  "x": ${guess.box.x}, "y": ${guess.box.y}, "z": ${guess.box.z},\n  "width": ${guess.box.w}, "depth": ${guess.box.d} }   // metres, y is up`
    : `{ "object": "${request.action.object}",\n  "relation": "${request.action.relation}",\n  "target": "${request.action.target}" }`

  return (
    <div className="placeroom" data-step={t} data-request={req}>
      <Widget title="Flagship preview: place an object from a request" ref={anim.ref}>
        <p className="lead">
          The chatbot picks an <b>object</b> and a <b>relation</b>. Plain geometry code finds the spot, and checks can reject it.{' '}
          <span className="scripted">No live model or API: the requests and the chatbot's replies are scripted. The geometry runs in your browser.</span>
        </p>
        <div className="btnrow requests" role="group" aria-label="Request">
          {ids.map((id) => (
            <button key={id} type="button" data-req={id} className={id === req ? 'btn on' : 'btn'} aria-pressed={id === req} aria-label={REQUESTS[id].text} onClick={() => pick(id)}>
              <span className="long">{REQUESTS[id].text}</span>
              <span className="short">{SHORT[id]}</span>
            </button>
          ))}
        </div>

        <div className="stage">
          <div className="view angled">
            <Room3D
              items={items}
              fresh={fresh}
              look={look}
              target={t === 1 ? request.action.target : undefined}
              turn={turn}
              onTurn={setTurn}
              gaps={gaps}
              through={through}
            />
            <Slider label="Turn the view" min={-MAX_TURN} max={MAX_TURN} step={1} value={turn} onChange={setTurn} unit="°" />
          </div>
          <div className="stepper">
        <Controls anim={anim} showBack label="Walk through the steps" />
        <ol className="chain">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" aria-label={`${i + 1}. ${s}`} aria-current={i === t ? 'step' : undefined} className={i === t ? 'on' : i < t ? 'done' : ''} onClick={() => { pause(); goto(i) }}>
                <span>{i + 1}.</span>
                <span className="nm"> {s}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="panel" aria-live="polite">
          {t === 0 && (
            <>
              <p className="say">“{request.text}.”</p>
              <p>Press Step to see what happens to this sentence.</p>
            </>
          )}
          {t === 1 && (
            <>
              <p>{guessing ? 'The chatbot writes the numbers itself:' : 'The chatbot writes what and where, in words the code understands. No numbers:'}</p>
              <pre className="json">{json}</pre>
              {req === 'shelf' && !guessing && <p>"A shelf for the desk" could also mean on the wall above it. A real system should ask.</p>}
            </>
          )}
          {t === 2 && (
            <>
              <p>{guessing ? `Nothing to compute: the numbers are taken as given (${guess.says}).` : `Code turns "${request.action.relation} the ${request.action.target}" into numbers, using the ${request.action.target}'s box:`}</p>
              {!guessing && (
                <dl className="why">
                  {placed.why.map((w) => (
                    <div key={w.label}>
                      <dt>{w.label}</dt>
                      <dd>{w.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          )}
          {t === 3 && (
            <>
              <p>
                Checking the <b data-subject>{sofaSelected ? 'sofa' : request.name}</b>
                {moved && !sofaSelected ? ' where you put it' : ''}:
              </p>
              <ul className="checks">
                {checks.map((c) => (
                  <li key={c.id} data-check={c.id} data-pass={c.pass} className={c.pass ? 'ok' : 'no'}>
                    <span className="mark">{c.pass ? '✓ pass' : '✗ fail'}</span> <b>{c.label}</b> <span className="detail">{c.detail}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {t === 4 && (
            <div data-result={newPassed ? 'accepted' : 'rejected'}>
              {newPassed ? (
                <>
                  <p>
                    <b>All four checks pass.</b> {isKept ? `The ${request.name} is in the room.` : `Keep the ${request.name}?`}
                  </p>
                  <div className="btnrow">
                    <button type="button" className="btn" disabled={isKept} onClick={() => setKept([...kept.filter((k) => k.id !== req), item])}>
                      Keep it
                    </button>
                  </div>
                  {req === 'throw' && (
                    <>
                      <p className="warnline">And it is still wrong. The checks see one box per object, and a sofa is not a box.</p>
                      <GapCut sofa={sofaItem} sheet={item} />
                    </>
                  )}
                  {scale !== 1 && !guessing && <p className="warnline">The checks passed, but the size is wrong by {Math.round((1 / scale - 1) * 100)}%: they measure in the same wrong units. Ask the user for one real length.</p>}
                </>
              ) : (
                <p>
                  <b>Rejected.</b> Failed: {runChecks(item, world, surfaceFor(req, world)).filter((c) => !c.pass).map((c) => c.detail).join('; ')}. Nothing was added.
                </p>
              )}
            </div>
          )}
        </div>
          </div>
          <div className="options">
        <div className="controls">
          <Toggle label="Let the chatbot guess the coordinates" checked={guessing} onChange={(v) => { setGuessing(v); restart() }} />
          {guessing ? (
            <button type="button" className="btn" onClick={() => { setGuessNo((guessNo + 1) % GUESSES[req].length); setMoved(null); setSubject('new') }}>
              Another guess ({guessNo + 1} of {GUESSES[req].length})
            </button>
          ) : (
            <Slider
              label="System's room scale"
              min={0.5}
              max={1.5}
              step={0.05}
              value={scale}
              onChange={(v) => { setScale(v); setMoved(null); setSubject('new'); if (t < 2) goto(2) }}
              format={(v) => (v === 1 ? 'correct' : `thinks the 1.40 m bed is ${(1.4 * v).toFixed(2)} m`)}
            />
          )}
        </div>
        {guessing && <p className="warnline">Guesses are hand-written examples of plausible mistakes, not output from a real model.</p>}
          </div>
          <div className="view top">
            <PlanView items={items} fresh={fresh} look={look} walks={paths} handles={handles} />
            <p className="hint">Drag the sofa{showNew ? ` or the ${request.name}` : ''} here (or focus it and use arrow keys). Dashed lines are walking paths. Metres; y is up.</p>
            <div className="btnrow">
              <button type="button" className="btn" disabled={!showNew} onClick={() => { setMoved({ x: now.x, z: now.z, yaw: now.yaw + Math.PI / 12 }); setSubject('new'); if (t < 3) goto(3) }}>
                Rotate {request.name} 15°
              </button>
              <button type="button" className="btn" disabled={!moved && !sofaMoved} onClick={() => { setMoved(null); if (sofaMoved) moveSofa(...SOFA_HOME); setSubject('new') }}>
                Undo drags
              </button>
            </div>
          </div>
        </div>

        <div className="log">
          <span data-log>Added so far: {kept.length ? kept.map((k) => k.name).join(', ') : 'nothing'}.</span>
          <button
            type="button"
            className="btn"
            disabled={!kept.length}
            onClick={() => {
              setKept(kept.slice(0, -1))
              restart()
            }}
          >
            Undo last addition
          </button>
        </div>
      </Widget>
    </div>
  )
}
