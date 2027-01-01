// Lesson 04: overlap of two boxes, and a shelf of cans with hand-made detector boxes. No model runs here.
import { iou, type Box } from '../../../components/geom'

export type { Box }

/** Shared area as a percentage of all the area the two boxes cover. */
export const overlapPercent = (a: Box, b: Box): number => Math.round(100 * iou(a, b))

// ---------- the mug ----------

export const MUG_VIEW = { w: 360, h: 220 }
/** The box a person marked: the whole mug, rim to base, handle included. */
export const MUG_BOX: Box = [96, 52, 236, 184]
export const MUG_TRIES: { label: string; box: Box }[] = [
  { label: 'A snug box', box: [99, 55, 233, 180] },
  { label: 'Much too big', box: [46, 24, 296, 210] },
  { label: 'Handle left out', box: [96, 52, 194, 184] },
  { label: 'Slid to one side', box: [146, 52, 286, 184] },
]

/** The box between two dragged corners, kept inside the picture. */
export function boxFromCorners(ax: number, ay: number, bx: number, by: number): Box {
  const x = (v: number) => Math.min(MUG_VIEW.w, Math.max(0, v))
  const y = (v: number) => Math.min(MUG_VIEW.h, Math.max(0, v))
  return [x(Math.min(ax, bx)), y(Math.min(ay, by)), x(Math.max(ax, bx)), y(Math.max(ay, by))]
}

/** Keyboard: move a box, or (resize) move only its right and bottom sides. */
export function nudgeBox([x1, y1, x2, y2]: Box, dx: number, dy: number, resize: boolean): Box {
  if (resize) return [x1, y1, Math.min(MUG_VIEW.w, Math.max(x1 + 10, x2 + dx)), Math.min(MUG_VIEW.h, Math.max(y1 + 10, y2 + dy))]
  const mx = Math.min(MUG_VIEW.w - x2, Math.max(-x1, dx))
  const my = Math.min(MUG_VIEW.h - y2, Math.max(-y1, dy))
  return [x1 + mx, y1 + my, x2 + mx, y2 + my]
}

// ---------- the shelf ----------

export const CAN = { w: 52, h: 82 }

/** Where each can stands: top-left corner of its true box. Cans with a smaller y stand further back. */
export const CANS: { x: number; y: number; color: string }[] = [
  { x: 12, y: 70, color: '#c0392b' },
  { x: 48, y: 46, color: '#1f6fb2' },
  { x: 84, y: 70, color: '#2e8b57' },
  { x: 150, y: 70, color: '#c0392b' },
  { x: 163, y: 53, color: '#e0a020' }, // mostly hidden behind the can before it
  { x: 228, y: 46, color: '#7d4aa8' },
  { x: 262, y: 70, color: '#1f6fb2' },
  { x: 302, y: 46, color: '#2e8b57' },
]
export const HIDDEN_CAN = 4

/** A detector's box. `can` says which can it was drawn for; the clean-up never looks at it. */
export type Detection = { can: number; box: Box; score: number; label: 'above' | 'below' }

const det = (can: number, score: number, label: Detection['label'], dx = 0, dy = 0, w = CAN.w, h = CAN.h): Detection => {
  const { x, y } = CANS[can]
  return { can, score, label, box: [x + dx, y + dy, x + dx + w, y + dy + h] }
}

/** Hand-made: what a detector might draw on this shelf. */
export const DETECTIONS: Detection[] = [
  det(0, 96, 'below'),
  det(0, 81, 'above', 4, -3),
  det(1, 92, 'above'),
  det(1, 70, 'below', -3, 4),
  det(2, 94, 'below'),
  det(2, 77, 'above', -3, 4),
  det(3, 97, 'below'),
  det(3, 58, 'above', 0, 42, CAN.w, 30), // only the label
  det(4, 66, 'above'),
  det(4, 52, 'below', -3, 0),
  det(5, 90, 'above'),
  det(5, 63, 'below', -6, -6, 64, 94), // loose, too big
  det(6, 93, 'below'),
  det(6, 74, 'above', 5, 5),
  det(7, 89, 'above'),
  det(7, 68, 'below', 4, -2),
]

/**
 * The clean-up step: take boxes from the highest score down, and keep one only if it overlaps every box
 * already kept by less than `limit` percent. Returns the indices of the kept boxes.
 */
export function cleanUp(dets: { box: Box; score: number }[], limit: number): number[] {
  const order = dets.map((_, i) => i).sort((a, b) => dets[b].score - dets[a].score)
  const kept: number[] = []
  for (const i of order) if (kept.every((k) => 100 * iou(dets[i].box, dets[k].box) < limit)) kept.push(i)
  return kept.sort((a, b) => a - b)
}

export const LIMIT = { min: 5, max: 90, step: 5 }

/** The count, and which cans ended up with no box or with more than one. */
export function countAt(limit: number): { kept: number[]; count: number; missed: number[]; doubled: number[] } {
  const kept = cleanUp(DETECTIONS, limit)
  const boxes = CANS.map((_, c) => kept.filter((i) => DETECTIONS[i].can === c).length)
  const pick = (test: (n: number) => boolean) => boxes.flatMap((n, c) => (test(n) ? [c] : []))
  return { kept, count: kept.length, missed: pick((n) => n === 0), doubled: pick((n) => n > 1) }
}
