// Lesson 5: how much looking there is when every word looks at itself and each word before it.
export const LENGTHS = [10, 20, 40]
export const looks = (words: number) => (words * (words + 1)) / 2
