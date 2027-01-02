// Put text labels in a drawing so that none overlaps another label, a line or a box it must stay off.
// Units are the drawing's own. The font is monospace, so a label's size is known without measuring.

export type R = { x0: number; y0: number; x1: number; y1: number }
export type Seg = [number, number, number, number]

export type Want = {
  id: string
  text: string
  /** The point the label belongs to; it is also the first position tried. */
  at: [number, number]
  /** Boxes this label must stay off. */
  avoid?: R[]
}

export type Placed = { id: string; text: string; x: number; y: number; box: R; leader?: Seg }

export const textBox = (text: string, [x, y]: [number, number], size: number): R => {
  const w = text.length * size * 0.6 + 6
  const h = size * 1.35
  return { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 }
}

export const hitsRect = (a: R, b: R): boolean => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1

/** Does the segment pass through the box? (Clip the segment against each side in turn.) */
export function hitsSeg(r: R, [x0, y0, x1, y1]: Seg): boolean {
  let lo = 0
  let hi = 1
  const dx = x1 - x0
  const dy = y1 - y0
  for (const [p, q] of [[-dx, x0 - r.x0], [dx, r.x1 - x0], [-dy, y0 - r.y0], [dy, r.y1 - y0]]) {
    if (p === 0) {
      if (q <= 0) return false
    } else if (p < 0) lo = Math.max(lo, q / p)
    else hi = Math.min(hi, q / p)
  }
  return lo < hi
}

/** Labels are placed in the order given: each takes the free position nearest its point, or is left out. */
export function placeLabels(wants: Want[], w: number, h: number, size: number, segs: Seg[] = [], rects: R[] = []): Placed[] {
  const done: Placed[] = []
  const lines = [...segs]
  // offsets around the point, nearest first; sideways is cheaper than up and down because labels are wide
  const offsets: [number, number][] = []
  for (let i = -20; i <= 20; i++) for (let j = -22; j <= 22; j++) offsets.push([i * size * 0.75, j * size * 0.6])
  offsets.sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || a[1] - b[1] || a[0] - b[0])
  for (const want of wants) {
    for (const [dx, dy] of offsets) {
      const c: [number, number] = [want.at[0] + dx, want.at[1] + dy]
      const box = textBox(want.text, c, size)
      if (box.x0 < 1 || box.y0 < 1 || box.x1 > w - 1 || box.y1 > h - 1) continue
      if (done.some((d) => hitsRect(box, d.box)) || rects.some((r) => hitsRect(box, r)) || want.avoid?.some((r) => hitsRect(box, r))) continue
      if (lines.some((s) => hitsSeg(box, s))) continue
      // a leader line when the label had to move well away
      const end: [number, number] = [Math.max(box.x0, Math.min(box.x1, want.at[0])), Math.max(box.y0, Math.min(box.y1, want.at[1]))]
      const far = Math.hypot(end[0] - want.at[0], end[1] - want.at[1]) > size
      const leader: Seg | undefined = far ? [end[0], end[1], want.at[0], want.at[1]] : undefined
      if (leader && done.some((d) => hitsSeg(d.box, leader))) continue
      done.push({ id: want.id, text: want.text, x: c[0], y: c[1], box, leader })
      if (leader) lines.push(leader)
      break
    }
  }
  return done
}

/** The sides of a closed outline, as segments. */
export const edges = (pts: [number, number][]): Seg[] => pts.map((p, i) => [...p, ...pts[(i + 1) % pts.length]] as Seg)
