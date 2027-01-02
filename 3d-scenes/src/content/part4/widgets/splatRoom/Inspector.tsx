// What one splat is: its stored numbers, its outline now (enlarged) and its outline from other view angles.
import { Sym } from '../../../../components'
import { ellipseAxes, normalize, type Camera, type Sym2, type Vec3 } from './math'
import { axisLines, cameraFor, footprint, rgb, type Scene, type View } from './view'

const VIEWS = [5, 25, 45, 65, 85]

function Blob({ S, color, x, y, scale, id }: { S: Sym2; color: Vec3; x: number; y: number; scale: number; id: string }) {
  const e = ellipseAxes(S)
  const shape = { cx: 0, cy: 0, rx: 2 * e.major * scale, ry: 2 * e.minor * scale }
  return (
    <g transform={`translate(${x} ${y}) rotate(${(e.angle * 180) / Math.PI})`}>
      <radialGradient id={id}>
        <stop offset="0" stopColor={rgb(color)} stopOpacity="1" />
        <stop offset="0.5" stopColor={rgb(color)} stopOpacity="0.75" />
        <stop offset="1" stopColor={rgb(color)} stopOpacity="0.14" />
      </radialGradient>
      <ellipse {...shape} fill={`url(#${id})`} />
      <ellipse {...shape} className="sr-ring" />
    </g>
  )
}

export function Inspector({ scene, view, cam, index, uid, width, height }: { scene: Scene; view: View; cam: Camera; index: number; uid: string; width: number; height: number }) {
  const s = scene.splats[index]
  const now = footprint(scene, cam, index)
  const others = VIEWS.map((yaw) => {
    const c = cameraFor({ ...view, yaw }, width, height)
    return { yaw, f: footprint(scene, c, index) }
  })
  const all = [now, ...others.map((o) => o.f)].flatMap((f) => (f ? [2 * ellipseAxes(f.S).major] : []))
  const k = 30 / Math.max(...all, 1e-6)
  const e = now && ellipseAxes(now.S)
  const q = s.rotation
  const turn = (2 * Math.acos(Math.min(1, Math.abs(q[0]) / Math.hypot(...q))) * 180) / Math.PI
  const axis = normalize([q[1], q[2], q[3]])

  // Close-up: the outline now, enlarged, with the three axes.
  const big = e ? 62 / Math.max(2 * e.major, 1e-6) : 0
  const lines = now ? axisLines(scene, cam, index, 1).map((l) => l.map(([u, v]) => [90 + (u - now.u) * big, 75 + (v - now.v) * big])) : []

  return (
    <div className="sr-inspect" data-testid="inspector">
      <dl className="sr-facts">
        <div>
          <dt>Part of</dt>
          <dd data-fact="part">
            the {s.part} (splat {index.toLocaleString('en-US')})
          </dd>
        </div>
        <div>
          <dt>
            <Sym c="a">Center μ (m)</Sym>
          </dt>
          <dd data-fact="center" className="sym-a">{s.center.map((x) => x.toFixed(2)).join(', ')}</dd>
        </div>
        <div>
          <dt>
            <Sym c="b">Axis sizes s (cm)</Sym>
          </dt>
          <dd data-fact="scale" className="sym-b">{s.scale.map((x) => (100 * x).toFixed(1)).join(', ')}</dd>
        </div>
        <div>
          <dt>
            <Sym c="b">Rotation R (w, x, y, z)</Sym>
          </dt>
          <dd data-fact="rotation" className="sym-b">
            {q.map((x) => x.toFixed(2)).join(', ')}
            <small>
              {turn < 0.5 ? 'not turned' : `${turn.toFixed(0)}° about (${axis.map((x) => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1)).join(', ')})`}
            </small>
          </dd>
        </div>
        <div>
          <dt>
            <Sym c="d">Opacity α̂</Sym>
          </dt>
          <dd data-fact="opacity" className="sym-d">{s.opacity.toFixed(2)}</dd>
        </div>
        <div>
          <dt>
            <Sym c="c">Color c</Sym>
          </dt>
          <dd data-fact="color" className="sym-c">
            <span className="sr-swatch" style={{ background: rgb(s.color) }} /> {s.color.map((x) => Math.round(255 * x)).join(', ')}
          </dd>
        </div>
        <div>
          <dt>
            <Sym c="b">Outline on screen</Sym>
          </dt>
          <dd data-fact="outline" className="sym-b">{e ? `${(4 * e.major).toFixed(1)} × ${(4 * e.minor).toFixed(1)} px, tilted ${((e.angle * 180) / Math.PI).toFixed(0)}°` : 'behind the camera'}</dd>
        </div>
      </dl>
      {now && (
        <figure className="sr-closeup">
          <svg viewBox="0 0 180 150" role="img" aria-label="The chosen splat enlarged: its elliptical outline and its three axes">
            <Blob S={now.S} color={s.color} x={90} y={75} scale={big} id={`${uid}-big`} />
            <circle className="f-sym-a" cx="90" cy="75" r="3.5" />
            {lines.map((l, a) => (
              <g key={a}>
                <line className="sr-axis" x1={l[0][0]} y1={l[0][1]} x2={l[1][0]} y2={l[1][1]} />
                <text className="t t-b mid" x={l[1][0]} y={l[1][1] - 3}>
                  {a + 1}
                </text>
              </g>
            ))}
          </svg>
          <figcaption>Close-up of its outline (2 standard deviations) and its three axes, as seen now.</figcaption>
        </figure>
      )}
      <figure className="sr-strip">
        <svg viewBox="0 0 400 96" role="img" aria-label="The same splat's outline from five view angles">
          {others.map((o, i) => (
            <g key={o.yaw} data-strip={o.f ? `${(4 * ellipseAxes(o.f.S).major).toFixed(2)}x${(4 * ellipseAxes(o.f.S).minor).toFixed(2)}` : ''}>
              {o.f && <Blob S={o.f.S} color={s.color} x={40 + 80 * i} y={40} scale={k} id={`${uid}-${o.yaw}`} />}
              <text className="t t-s mid" x={40 + 80 * i} y={90}>
                turned {o.yaw}°
              </text>
            </g>
          ))}
        </svg>
        <figcaption>One 3D blob, five view angles, five outlines.</figcaption>
      </figure>
    </div>
  )
}
