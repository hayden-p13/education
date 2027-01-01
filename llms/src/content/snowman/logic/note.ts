// The note game of lesson 4: a story goes by one word at a time, and only a note of fixed size is left.
// No model here. The reader plays the program; what the note can answer is worked out from what is on it.

export type Question = { ask: string; /** the word of the story that holds the answer */ key: string }
export type Story = { id: string; title: string; size: number; text: string; questions: Question[] }

export const SHORT: Story = {
  id: 'note-short',
  title: 'A note that holds five words',
  size: 5,
  text: 'On Tuesday Nadia left her green umbrella on bus nine. Then she bought oranges, phoned her brother about the weekend, and walked home in the rain.',
  questions: [
    { ask: 'On what day did this happen?', key: 'Tuesday' },
    { ask: 'What color was the umbrella?', key: 'green' },
    { ask: 'Which bus was it?', key: 'nine' },
    { ask: 'Who did she phone?', key: 'brother' },
  ],
}

export const LONG: Story = {
  id: 'note-long',
  title: 'A bigger note: eight words, and a longer story',
  size: 8,
  text: 'The key to the garden shed is under the yellow pot. Sam borrowed the ladder on Friday. The plants need water twice a week, and the cat must stay indoors at night.',
  questions: [
    { ask: 'Where is the key?', key: 'pot' },
    { ask: 'What color is that pot?', key: 'yellow' },
    { ask: 'Who borrowed the ladder?', key: 'Sam' },
    { ask: 'What opens with the key?', key: 'shed' },
    { ask: 'How often do the plants need water?', key: 'twice' },
    { ask: 'Who must stay indoors?', key: 'cat' },
  ],
}

export const wordsOf = (s: Story) => s.text.split(' ')
export const bare = (w: string) => w.replace(/[.,]/g, '')

/** Little words go by on their own, so the reader decides only about words worth deciding about. */
const LITTLE = new Set('a an and at in is must of on the then to under she her about'.split(' '))
export const isLittle = (w: string) => LITTLE.has(bare(w).toLowerCase())

/** Positions of the words the reader decides about. */
export const choicesOf = (s: Story) => wordsOf(s).flatMap((w, i) => (isLittle(w) ? [] : [i]))

export type State = {
  /** how many words have been decided about */
  at: number
  /** positions in the story of the words on the note, in the order of its places */
  note: number[]
}
export const start: State = { at: 0, note: [] }

const current = (s: Story, st: State) => choicesOf(s)[st.at]

/** Write the word on show into a free place. Does nothing when the note is full. */
export function keep(s: Story, st: State): State {
  const word = current(s, st)
  if (word === undefined || st.note.length >= s.size) return st
  return { at: st.at + 1, note: [...st.note, word] }
}

export function letGo(s: Story, st: State): State {
  return current(s, st) === undefined ? st : { ...st, at: st.at + 1 }
}

/** Put the word on show where another word was. */
export function swap(s: Story, st: State, position: number): State {
  const word = current(s, st)
  if (word === undefined) return st
  return { at: st.at + 1, note: st.note.map((p) => (p === position ? word : p)) }
}

/** Whether the note holds the word that answers the question. */
export const canAnswer = (s: Story, note: number[], q: Question) => note.some((p) => bare(wordsOf(s)[p]) === q.key)
