// Decorative motif: a camera path around a room corner, turning into a cloud of soft ellipses (splats).
const DOTS: [number, number, number, number, number][] = [
  [420, 128, 26, 9, -8], [452, 120, 18, 8, 12], [486, 130, 24, 10, 4], [436, 150, 16, 7, 30],
  [470, 152, 30, 9, -14], [505, 148, 14, 8, 40], [455, 96, 10, 22, 6], [540, 104, 9, 30, -4],
]
const CAMERAS: [number, number][] = [[40, 132], [92, 70], [170, 42], [248, 62]]

export function HeroMotif() {
  return (
    <svg className="hero-motif" viewBox="0 0 640 215" role="img" aria-label="Decorative motif: a camera moves around a sofa drawn as a wireframe, and the same sofa appears again as a cloud of soft ellipses.">
      <path className="hm-path" d="M40 132C60 50 180 20 248 62" />
      {CAMERAS.map(([x, y]) => (
        <path key={x} className="hm-cam" d={`M${x} ${y}l16 -9v18zM${x - 9} ${y - 6}h9v12h-9z`} />
      ))}
      <path className="hm-grid" d="M96 150V116h22v14h100v-14h22v34zM118 130v-26h100v26M104 150v10M232 150v10" />
      <path className="hm-arrow" d="M300 130h60M350 122l10 8l-10 8" />
      {DOTS.map(([x, y, rx, ry, a], i) => (
        <ellipse key={i} className={`hm-splat s${i % 3}`} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${a} ${x} ${y})`} />
      ))}
      <text className="hm-lbl" x="168" y="195" textAnchor="middle">frames from a phone</text>
      <text className="hm-lbl" x="480" y="195" textAnchor="middle">a scene you can edit</text>
    </svg>
  )
}
