import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import { Controls, Slider, Toggle, Widget, useAnimation, useUid } from '../../../../components'
import { Inspector } from './Inspector'
import { PixelPanel } from './PixelPanel'
import { compositeBackToFront, ellipseAxes, projectPoint, toCamera, type Vec3 } from './math'
import { createRenderer, type Difference, type Frame, type Renderer } from './renderer'
import { buildRoom } from './scene'
import { BAD_CASE, HOME, LIMITS, axisLines, cameraFor, clampView, drawOrder, footprint, layersAt, pick, prepare, type View } from './view'
import './splatRoom.css'

type Mode = 'look' | 'apart' | 'order'
type OrderKind = 'sorted' | 'none' | 'frozen'

const MODES: { value: Mode; label: string; hint: string }[] = [
  { value: 'look', label: '1. Look around', hint: 'Drag to turn the room. Pinch, Ctrl + scroll or the buttons to zoom.' },
  { value: 'apart', label: '2. Take it apart', hint: 'Shrink every splat. Then tap one to open it up, and turn the room.' },
  { value: 'order', label: '3. Break the order', hint: 'Draw the splats in the wrong order, then turn the room. Tap to move the cross.' },
]
const ORDERS: { value: OrderKind; label: string }[] = [
  { value: 'sorted', label: 'Sorted far to near' },
  { value: 'none', label: 'No sorting' },
  { value: 'frozen', label: 'Frozen from an old view' },
]
// Splats worth a look, found by the part and a point near it.
const EXAMPLES: [string, Vec3][] = [
  ['sofa seat cushion', [0.7, 0.47, -1.0]],
  ['floor', [1.4, 0, 0.9]],
  ['plant leaf', [-1.25, 0.95, 0.95]],
  ['rug', [-0.5, 0, 0.45]],
  ['lamp shade', [-1.2, 1.35, -1.2]],
  ['mustard pillow', [-0.3, 0.7, -1.25]],
]
const TURN = 1.5 // degrees per animation tick

function themeBackground(): Vec3 {
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--sunk').trim()
  const m = /^#([0-9a-f]{6})$/i.exec(hex)
  return m ? ([0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255) as Vec3) : [0.1, 0.1, 0.2]
}

export function SplatRoom() {
  const uid = useUid()
  const scene = useMemo(() => prepare(buildRoom()), [])
  const examples = useMemo(
    () =>
      EXAMPLES.map(([part, at]) => {
        let best = 0
        let d = Infinity
        scene.splats.forEach((s, i) => {
          const e = Math.hypot(s.center[0] - at[0], s.center[1] - at[1], s.center[2] - at[2])
          if (s.part === part && e < d) [d, best] = [e, i]
        })
        return best
      }),
    [scene],
  )

  const [mode, setMode] = useState<Mode>('look')
  const [view, setView] = useState<View>(HOME)
  const [size, setSize] = useState(1)
  const [selected, setSelected] = useState(examples[0])
  const [orderKind, setOrderKind] = useState<OrderKind>('sorted')
  const [frozen, setFrozen] = useState<{ order: Uint32Array; yaw: number; pitch: number } | null>(null)
  const [marker, setMarker] = useState({ x: 0.68, y: 0.6 }) // fractions of the canvas
  const [width, setWidth] = useState(700)
  const [failed, setFailed] = useState(false)
  const [redraw, setRedraw] = useState(0) // bumped on theme change and context restore
  const [wrong, setWrong] = useState<Difference | null>(null)
  const [paint, setPaint] = useState(false)
  const marks = useRef<HTMLCanvasElement>(null)

  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<Renderer | null>(null)

  // On a phone the picture stays short, so that it and what it explains fit one screen together.
  const height = Math.round(Math.max(width * 0.66, Math.min(width, 260)))
  const cam = useMemo(() => cameraFor(view, width, height), [view, width, height])
  const sorted = useMemo(() => drawOrder(scene, cam), [scene, cam])
  const fileOrder = useMemo(() => Uint32Array.from(scene.splats, (_, i) => i), [scene])
  const kind = mode === 'order' ? orderKind : 'sorted'
  const order = kind === 'none' ? fileOrder : kind === 'frozen' && frozen ? frozen.order : sorted
  const shownSize = mode === 'apart' ? size : 1
  const background = useMemo(() => themeBackground(), [redraw]) // eslint-disable-line react-hooks/exhaustive-deps
  const frame: Frame = useMemo(
    () => ({ cam, width, height, size: shownSize, background, order }),
    [cam, width, height, shownSize, background, order],
  )

  // "Turn the room": each tick of the shared animation turns a little, back and forth.
  const ticks = useRef({ t: 0, dir: 1 })
  const anim = useAnimation({
    steps: 1_000_000,
    initial: 0,
    intervalMs: 50,
    autoplay: false,
    onFrame: (t) => {
      const advanced = t > ticks.current.t
      ticks.current.t = t
      if (!advanced) return
      setView((v) => {
        if (v.yaw + TURN * ticks.current.dir > LIMITS.yaw[1]) ticks.current.dir = -1
        if (v.yaw + TURN * ticks.current.dir < LIMITS.yaw[0]) ticks.current.dir = 1
        return clampView({ ...v, yaw: v.yaw + TURN * ticks.current.dir })
      })
    },
  })
  const { pause, reset, ref: stageRef } = anim
  const resetAll = () => {
    reset()
    setView(HOME)
    setSize(1)
  }
  const move = useCallback((dyaw: number, dpitch: number, zoom = 1) => setView((v) => clampView({ yaw: v.yaw + dyaw, pitch: v.pitch + dpitch, dist: v.dist * zoom })), [])

  // Create the GPU objects once; free them when the widget goes away.
  useEffect(() => {
    const el = canvas.current!
    const start = () => {
      renderer.current = createRenderer(el, scene)
      setFailed(!renderer.current)
      setRedraw((n) => n + 1)
    }
    const lost = (e: Event) => e.preventDefault()
    el.addEventListener('webglcontextlost', lost)
    el.addEventListener('webglcontextrestored', start)
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return // plain scrolling stays with the page
      e.preventDefault()
      move(0, 0, Math.exp(Math.max(-40, Math.min(40, e.deltaY)) * 0.005))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    start()
    const theme = new MutationObserver(() => setRedraw((n) => n + 1))
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      theme.disconnect()
      el.removeEventListener('webglcontextlost', lost)
      el.removeEventListener('webglcontextrestored', start)
      el.removeEventListener('wheel', wheel)
      const made = renderer.current !== null
      renderer.current?.dispose()
      renderer.current = null
      // Give the context back once the canvas has really left the page (not on a development re-mount).
      queueMicrotask(() => {
        if (made && !el.isConnected) el.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [scene, move])

  useEffect(() => {
    const el = stageRef.current!
    const measure = () => el.clientWidth && setWidth(el.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [stageRef])

  // Draw on demand: one frame after anything changes, nothing while the picture is still.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const el = canvas.current
      const r = renderer.current
      if (!el || !r) return
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.round(width * dpr)
      const h = Math.round(height * dpr)
      if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h]
      r.draw(frame)
      // For the headless check: compare the GPU picture with the tested CPU math.
      Object.assign(el, {
        splat: {
          info: r.info,
          count: scene.splats.length,
          time: () => r.time(frame),
          gpu: (x: number, y: number) => r.readPixel(frame, x, y),
          cpu: (x: number, y: number) => compositeBackToFront(layersAt(scene, frame.cam, frame.order, x, y, frame.size), frame.background).map((c) => 255 * c),
          screen: (i: number) => projectPoint(frame.cam, toCamera(frame.cam, scene.splats[i].center)),
        },
      })
    })
    return () => cancelAnimationFrame(id)
  }, [frame, redraw, scene, width, height])

  // How wrong is the picture? Measured on a small image, at most every 150 ms (also while the room is turning).
  const measured = useRef(0)
  useEffect(() => {
    if (mode !== 'order') return
    const id = window.setTimeout(
      () => {
        const r = renderer.current
        measured.current = performance.now()
        if (r) setWrong(r.difference(frame, { ...frame, order: sorted }))
      },
      Math.max(30, 150 - (performance.now() - measured.current)),
    )
    return () => window.clearTimeout(id)
  }, [mode, frame, sorted])

  // Paint the wrong pixels over the picture.
  const painted = mode === 'order' && paint && wrong !== null
  useEffect(() => {
    const el = marks.current
    const g = painted ? el?.getContext('2d') : null
    if (!el || !g || !wrong) return
    el.width = wrong.width
    el.height = wrong.height
    g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--heat')
    wrong.mask.forEach((bad, p) => bad && g.fillRect(p % wrong.width, Math.floor(p / wrong.width), 1, 1))
  }, [painted, wrong, redraw])

  const chooseOrder = (k: OrderKind) => {
    if (k === 'frozen') setFrozen({ order: sorted.slice(), yaw: view.yaw, pitch: view.pitch }) // a copy, so it counts as a new order
    setOrderKind(k)
  }
  // Freeze the order at one view and land on another where the mistake is plain, with the cross on the sofa.
  const jump = () => {
    pause()
    const { from, to } = BAD_CASE
    setFrozen({ order: drawOrder(scene, cameraFor(from, width, height)).slice(), yaw: from.yaw, pitch: from.pitch })
    setOrderKind('frozen')
    setView(to)
    const there = cameraFor(to, width, height)
    const [x, y] = projectPoint(there, toCamera(there, [0.8, 0.47, -1.15]))
    setMarker({ x: x / width, y: y / height })
  }

  // Pointer: one finger or the mouse turns the room, two fingers zoom, a still tap picks.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ travel: 0, multi: false, dx: 0, dy: 0 })
  const at = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect()
    return { x: e.clientX - box.left, y: e.clientY - box.top }
  }
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return
    pause()
    if (pointers.current.size === 0) gesture.current = { travel: 0, multi: false, dx: 0, dy: 0 }
    else gesture.current.multi = true
    pointers.current.set(e.pointerId, at(e))
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const drag = (e: PointerEvent<HTMLCanvasElement>) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) return
    const p = at(e)
    const other = [...pointers.current].find(([id]) => id !== e.pointerId)?.[1]
    pointers.current.set(e.pointerId, p)
    if (other) {
      const before = Math.hypot(prev.x - other.x, prev.y - other.y)
      const after = Math.hypot(p.x - other.x, p.y - other.y)
      if (before > 10 && after > 10) move(0, 0, before / after)
      return
    }
    const g = gesture.current
    g.travel += Math.hypot(p.x - prev.x, p.y - prev.y)
    // A finger that sets off up or down is scrolling the page: do not turn the room under it.
    if (e.pointerType === 'touch') {
      g.dx += p.x - prev.x
      g.dy += p.y - prev.y
      if (Math.hypot(g.dx, g.dy) < 10 || Math.abs(g.dy) > Math.abs(g.dx)) return
    }
    move(-(p.x - prev.x) * 0.3, (p.y - prev.y) * 0.25)
  }
  const up = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!pointers.current.delete(e.pointerId)) return
    if (e.type !== 'pointerup' || gesture.current.multi || gesture.current.travel > 8) return
    const p = at(e)
    tap(p.x, p.y)
  }
  const tap = (x: number, y: number) => {
    if (mode === 'apart') {
      const i = pick(scene, cam, x, y, size)
      if (i !== undefined) setSelected(i)
    }
    if (mode === 'order') setMarker({ x: x / width, y: y / height })
  }
  const nextExample = () => setSelected((s) => examples[(examples.indexOf(s) + 1) % examples.length])

  const key = (e: KeyboardEvent) => {
    const turns: Record<string, [number, number, number?]> = {
      ArrowLeft: [4, 0], ArrowRight: [-4, 0], ArrowUp: [0, 3], ArrowDown: [0, -3],
      '+': [0, 0, 0.9], '=': [0, 0, 0.9], '-': [0, 0, 1 / 0.9],
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (turns[e.key]) {
      pause()
      move(...turns[e.key])
    } else if (e.key === '0') resetAll()
    else if (mode === 'apart' && e.key === 'Enter') tap(width / 2, height / 2)
    else if (mode === 'apart' && e.key === 'n') nextExample()
    else return
    e.preventDefault()
  }

  const outline = mode === 'apart' ? footprint(scene, cam, selected, size) : undefined
  const ellipse = outline && ellipseAxes(outline.S)
  const count = scene.splats.length.toLocaleString('en-US')
  const mx = marker.x * width
  const my = marker.y * height

  return (
    <Widget title="Flagship preview: a room made of soft blobs" id="splat-room">
      <p className="sr-note">
        A <b>synthetic</b> room, not reconstructed from a video: we placed {count} 3D Gaussians ("splats") with a fixed random seed.
      </p>
      <div className="btnrow sr-modes" role="group" aria-label="Mode">
        {MODES.map((m) => (
          <button key={m.value} type="button" className={mode === m.value ? 'btn on' : 'btn'} aria-pressed={mode === m.value} onClick={() => setMode(m.value)}>
            {m.label}
          </button>
        ))}
      </div>
      <p className="sr-hint">{MODES.find((m) => m.value === mode)!.hint}</p>

      {mode === 'order' && (
        <div className="sr-row">
          <div className="btnrow" role="group" aria-label="Draw order">
            {ORDERS.map((o) => (
              <button key={o.value} type="button" className={orderKind === o.value ? 'btn on' : 'btn'} aria-pressed={orderKind === o.value} onClick={() => chooseOrder(o.value)}>
                {o.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn" onClick={jump}>
            Jump to a far view
          </button>
          <Toggle label="mark wrong pixels" checked={paint} onChange={setPaint} />
        </div>
      )}
      {mode === 'apart' && (
        <div className="sr-row">
          <Slider label="splat size" min={0.04} max={1} step={0.02} value={size} onChange={setSize} format={(v) => `${Math.round(100 * v)}%`} />
          <button type="button" className="btn" onClick={nextExample}>
            Open another splat
          </button>
        </div>
      )}

      <div
        className="sr-stage"
        ref={stageRef as RefObject<HTMLDivElement>}
        style={{ height: failed ? undefined : height }}
        data-yaw={view.yaw.toFixed(1)}
        data-pitch={view.pitch.toFixed(1)}
        data-dist={view.dist.toFixed(2)}
        data-size={shownSize}
        data-selected={selected}
        data-order={kind}
        data-painted={painted || undefined}
        data-wrong={mode === 'order' && wrong !== null ? wrong.share.toFixed(4) : ''}
      >
        <canvas
          ref={canvas}
          hidden={failed}
          tabIndex={0}
          role="application"
          aria-label="The room. Arrow keys turn it, plus and minus zoom, 0 resets. In Take it apart, Enter opens the splat in the middle and n the next example."
          style={{ width: '100%', height }}
          onPointerDown={down}
          onPointerMove={drag}
          onPointerUp={up}
          onPointerCancel={up}
          onKeyDown={key}
        />
        {failed && (
          <p className="sr-fallback" role="alert">
            This picture needs WebGL2, which this browser does not provide. Try a current Chrome, Safari or Firefox, or turn hardware acceleration on.
          </p>
        )}
        {painted && <canvas ref={marks} className="sr-marks" aria-hidden="true" data-testid="marks" />}
        {!failed && (
          <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
            {outline && ellipse && (
              <g data-testid="outline">
                {['sr-halo', 'sr-line'].map((c) => (
                  <g key={c} className={c}>
                    <ellipse cx={outline.u} cy={outline.v} rx={2 * ellipse.major} ry={2 * ellipse.minor} transform={`rotate(${(ellipse.angle * 180) / Math.PI} ${outline.u} ${outline.v})`} />
                    {axisLines(scene, cam, selected, size).map(([a, b], i) => (
                      <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
                    ))}
                    {/* a wide ring so a splat only a few pixels across can still be found */}
                    <circle cx={outline.u} cy={outline.v} r={Math.max(22, 2 * ellipse.major + 8)} strokeDasharray="4 5" />
                  </g>
                ))}
              </g>
            )}
            {mode === 'order' &&
              ['sr-halo', 'sr-line'].map((c) => (
                <g key={c} className={c}>
                  <path d={`M${mx - 11} ${my}h8M${mx + 3} ${my}h8M${mx} ${my - 11}v8M${mx} ${my + 3}v8`} />
                </g>
              ))}
          </svg>
        )}
      </div>

      {!failed && (
        <>
          <Controls anim={{ ...anim, reset: resetAll }} label="Turn the room">
            <div className="sr-cam" role="group" aria-label="Camera">
              <span>zoom</span>
              <button type="button" className="btn" onClick={() => move(0, 0, 0.85)} aria-label="Zoom in">+</button>
              <button type="button" className="btn" onClick={() => move(0, 0, 1 / 0.85)} aria-label="Zoom out">−</button>
              <span>look</span>
              <button type="button" className="btn" onClick={() => move(0, 8)} aria-label="Look higher">↑</button>
              <button type="button" className="btn" onClick={() => move(0, -8)} aria-label="Look lower">↓</button>
            </div>
          </Controls>
          {mode === 'apart' && <Inspector scene={scene} view={view} cam={cam} index={selected} uid={uid} width={width} height={height} />}
          {mode === 'order' && (
            <>
              <p className="readout sr-result" aria-live="polite">
                <b>{wrong === null ? '…' : `${(100 * wrong.share).toFixed(wrong.share > 0 && wrong.share < 0.095 ? 1 : 0)}%`}</b> of pixels differ visibly from the correct picture.{' '}
                {kind === 'sorted' && 'Sorted again for every view, farthest first, so near splats cover far ones.'}
                {kind === 'none' && 'Drawn in file order: far things get painted over near things.'}
                {kind === 'frozen' && frozen && `Order kept from turned ${frozen.yaw.toFixed(0)}°, height ${frozen.pitch.toFixed(0)}°. Now ${view.yaw.toFixed(0)}° and ${view.pitch.toFixed(0)}°.`}
                {kind === 'frozen' && view.yaw === BAD_CASE.to.yaw && view.pitch === BAD_CASE.to.pitch && frozen?.yaw === BAD_CASE.from.yaw && ' Look at the sofa and table: things behind them are painted on top.'}
              </p>
              <PixelPanel scene={scene} cam={cam} order={order} correct={sorted} x={mx} y={my} background={background} />
            </>
          )}
          <p className="sr-fine">
            Each splat here keeps one color from every angle; real splats can change color with view direction. Like many web viewers, this sorts all the splats together by center depth. The original renderer also keys that sort by screen tile, for speed.
          </p>
        </>
      )}
    </Widget>
  )
}
