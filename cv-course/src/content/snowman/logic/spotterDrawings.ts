// The ready-made drawings of lesson 03, written as strokes.
import { emptyGrid, stroke, type Grid } from './spotters'

type S = [number, number, number, number]

/** Strokes, then blobs of 2 by 2 squares (top left corners). */
function draw(strokes: S[], blobs: [number, number][] = []): Grid {
  let g = emptyGrid()
  for (const s of strokes) g = stroke(g, ...s)
  for (const [x, y] of blobs) g = stroke(stroke(g, x, y, x + 1, y), x, y + 1, x + 1, y + 1)
  return g
}

/** Mirror strokes left to right. */
const both = (strokes: S[]): S[] => [...strokes, ...strokes.map(([a, b, c, d]): S => [23 - a, b, 23 - c, d])]

export type DrawingId = 'cat' | 'house' | 'fish' | 'giraffe' | 'mug'

export const DRAWINGS: { id: DrawingId; label: string; grid: Grid }[] = [
  {
    id: 'cat',
    label: 'Cat',
    grid: draw(
      both([
        [7, 1, 3, 5],
        [7, 1, 11, 5],
        [11, 5, 11, 5],
        [3, 5, 3, 16],
        [3, 16, 7, 20],
        [7, 20, 11, 20],
        [0, 12, 7, 12],
        [0, 14, 7, 14],
        [10, 17, 11, 16],
        [11, 13, 11, 14],
      ]),
      [
        [7, 8],
        [15, 8],
      ],
    ),
  },
  {
    id: 'house',
    label: 'House',
    grid: draw([
      [11, 2, 2, 11],
      [11, 2, 20, 11],
      [4, 11, 4, 21],
      [18, 11, 18, 21],
      [4, 21, 18, 21],
      [9, 16, 9, 20],
      [13, 16, 13, 20],
      [9, 16, 13, 16],
    ]),
  },
  {
    id: 'fish',
    label: 'Fish',
    grid: draw(
      [
        [2, 12, 7, 7],
        [2, 12, 7, 17],
        [7, 7, 11, 7],
        [7, 17, 11, 17],
        [11, 7, 16, 12],
        [11, 17, 16, 12],
        [16, 12, 21, 7],
        [16, 12, 21, 17],
        [21, 7, 21, 17],
      ],
      [[6, 10]],
    ),
  },
  {
    // Seen from the side, facing right.
    id: 'giraffe',
    label: 'Giraffe',
    grid: draw(
      [
        // horns
        [15, 2, 15, 4],
        [17, 2, 17, 4],
        // ears
        [11, 2, 9, 4],
        [11, 2, 13, 4],
        [21, 2, 19, 4],
        [21, 2, 23, 4],
        // head, muzzle and one small eye
        [13, 5, 19, 5],
        [19, 5, 22, 8],
        [22, 8, 22, 9],
        [22, 9, 18, 9],
        [19, 7, 19, 7],
        // long neck
        [13, 5, 8, 10],
        [18, 9, 13, 14],
        // body
        [8, 10, 4, 12],
        [4, 12, 2, 14],
        [2, 14, 2, 17],
        [2, 17, 13, 17],
        [13, 14, 13, 17],
        // four long legs
        [2, 18, 2, 23],
        [5, 18, 5, 23],
        [10, 18, 10, 23],
        [13, 18, 13, 23],
        // tail
        [2, 13, 0, 15],
        [0, 15, 0, 19],
      ],
      [
        // knobs on the horns, a tuft on the tail, two spots on the body
        [14, 0],
        [17, 0],
        [0, 20],
        [4, 14],
        [9, 14],
        // two more on the neck
        [11, 11],
        [15, 7],
      ],
    ),
  },
  {
    id: 'mug',
    label: 'Mug',
    grid: draw([
      [5, 6, 16, 6],
      [5, 6, 5, 19],
      [16, 6, 16, 19],
      [5, 19, 16, 19],
      [17, 9, 19, 9],
      [19, 10, 19, 14],
      [17, 15, 19, 15],
    ]),
  },
]

export const drawing = (id: DrawingId): Grid => DRAWINGS.find((d) => d.id === id)!.grid
