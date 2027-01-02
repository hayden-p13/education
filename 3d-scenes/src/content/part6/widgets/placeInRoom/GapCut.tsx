import { gapProfile, aabb } from './geometry'
import { Labels } from './LabelLayer'
import { edges, placeLabels, type R, type Seg } from './labels'
import type { Item } from './scene'

/** A slice through the middle of the sofa (fixed x), z across and y up: the sheet, the real shape, and the air between. */
export function GapCut({ sofa, sheet }: { sofa: Item; sheet: Item }) {
  const s = aabb(sofa.box)
  const spans = gapProfile(sheet.box, sofa.parts, sofa.box.x)
  const W = 380
  const H = 170
  const SIZE = 12
  const k = 150
  const across = (z: number) => W / 2 + (z - sofa.box.z) * k
  const up = (y: number) => H - 12 - y * k
  const cut = sofa.parts.filter((p) => Math.abs(p.x - sofa.box.x) <= p.w / 2)
  const words = spans.filter((g) => g.gap > 0).map((g) => `${Math.round(g.gap * 100)} cm`)
  const rect = (z0: number, z1: number, y0: number, y1: number): R => ({ x0: across(z0), x1: across(z1), y0: up(y1), y1: up(y0) })
  const gaps = spans
    .filter((g) => g.gap > 0.01 && g.to - g.from > 0.08)
    .map((g) => ({ x: across((g.from + g.to) / 2), top: up(sheet.box.y), bottom: up(sheet.box.y - g.gap), cm: Math.round(g.gap * 100) }))
  const outline = rect(s.z0, s.z1, 0, sofa.box.h)
  const sheetLine: Seg = [across(aabb(sheet.box).z0), up(sheet.box.y), across(aabb(sheet.box).z1), up(sheet.box.y)]
  const segs: Seg[] = [
    ...edges([[outline.x0, outline.y0], [outline.x1, outline.y0], [outline.x1, outline.y1], [outline.x0, outline.y1]]),
    sheetLine,
    ...gaps.map((g): Seg => [g.x, g.top, g.x, g.bottom]),
  ]
  const placed = placeLabels(
    [
      ...gaps.map((g) => ({ id: `air${g.cm}`, text: `${g.cm} cm air`, at: [g.x, (g.top + g.bottom) / 2] as [number, number] })),
      { id: 'box', text: 'box the checks see (dashed)', at: [W / 2, outline.y0 - 14] as [number, number] },
    ],
    W,
    H,
    SIZE,
    segs,
    cut.map((p) => rect(p.z - p.d / 2, p.z + p.d / 2, p.y, p.y + p.h)),
  )

  return (
    <figure className="gapcut">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Slice through the sofa. The flat blanket hangs in the air, ${words.join(' and ')} above the sofa.`}>
        <line className="s-grid" x1="0" x2={W} y1={up(0)} y2={up(0)} />
        {cut.map((p, i) => (
          <rect key={i} className="cut-sofa" x={across(p.z - p.d / 2)} y={up(p.y + p.h)} width={p.d * k} height={p.h * k} />
        ))}
        <rect className="cut-box" data-box={`${outline.x0} ${outline.y0} ${outline.x1} ${outline.y1}`} x={outline.x0} y={outline.y0} width={outline.x1 - outline.x0} height={outline.y1 - outline.y0} />
        <line className="cut-sheet" data-clear x1={sheetLine[0]} x2={sheetLine[2]} y1={sheetLine[1]} y2={sheetLine[3]} />
        {gaps.map((g) => (
          <line key={g.cm} className="cut-gap" data-clear data-gap={g.cm} x1={g.x} x2={g.x} y1={g.top} y2={g.bottom} />
        ))}
        <Labels placed={placed} size={SIZE} hot={() => false} />
      </svg>
      <figcaption>Slice through the sofa. Red: the blanket. It would have to bend down to touch: that is draping, a cloth simulation or a pre-draped model. Neither is done here.</figcaption>
    </figure>
  )
}
