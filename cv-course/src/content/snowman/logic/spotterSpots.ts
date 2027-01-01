// Places the gray square can jump to (its top left corner).
export type HidingId = 'cat' | 'giraffe'

export const HIDING: Record<HidingId, { label: string; spots: { label: string; x: number; y: number }[] }> = {
  cat: {
    label: 'Cat',
    spots: [
      { label: 'An ear', x: 4, y: 0 },
      { label: 'An eye', x: 5, y: 6 },
      { label: 'Some whiskers', x: 0, y: 9 },
      { label: 'Mouth and chin', x: 8, y: 14 },
    ],
  },
  giraffe: {
    label: 'Giraffe',
    spots: [
      { label: 'An ear', x: 7, y: 0 },
      { label: 'A spot', x: 1, y: 11 },
      { label: 'The long neck', x: 10, y: 7 },
      { label: 'The legs', x: 7, y: 17 },
    ],
  },
}
