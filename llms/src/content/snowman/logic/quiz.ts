// "Can you beat the tally?": new sentences (not in the text) with the last word hidden.
import { choices, model, type Back } from './tally'

export const QUIZ_BACK: Back = 2

export type Round = {
  /** The sentence up to the hidden word. */
  before: string
  answer: string
  options: string[]
  /** The words that give the answer away, as they appear in `before`. */
  clue: string
}

export const ROUNDS: Round[] = [
  { before: 'Turn off the light and sleep', answer: 'well', options: ['outside', 'well', 'late', 'now'], clue: 'Turn off the light' },
  { before: 'My phone is almost empty, so I need to', answer: 'charge', options: ['water', 'buy', 'charge', 'go'], clue: 'phone is almost empty' },
  { before: 'We packed our towels, and now we are going to the', answer: 'beach', options: ['market', 'beach', 'library', 'station'], clue: 'packed our towels' },
  { before: 'The bread just came out of the oven, so it is still', answer: 'warm', options: ['quiet', 'late', 'warm', 'open'], clue: 'out of the oven' },
  { before: 'I cannot get in, because I left my keys on the', answer: 'table', options: ['weekend', 'way', 'table', 'grass'], clue: 'left my keys' },
  { before: 'My dog saw the red ball and started to', answer: 'run', options: ['rain', 'run', 'snow', 'read'], clue: 'dog saw the red ball' },
  { before: 'The library book is due today, so I need to', answer: 'return', options: ['water', 'charge', 'return', 'buy'], clue: 'library book is due' },
  { before: 'That meal was so good. Thank you for the lovely', answer: 'dinner', options: ['dinner', 'weather', 'boots', 'train'], clue: 'That meal' },
]

export const wordsOf = (text: string): string[] => text.split(' ').map((w) => (w === 'I' ? w : w.toLowerCase()))

/** The tally's guess: the most frequent word after the last two words it sees. */
export const tallyGuess = (round: Round): string => choices(model, wordsOf(round.before), QUIZ_BACK)[0]?.word ?? ''
