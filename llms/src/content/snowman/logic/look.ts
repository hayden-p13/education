// Lesson 5. The shares in the first play are a hand-made illustration. The second play mixes real word
// numbers (see bankData.ts) by a share the reader sets.
import { BANK_MIX } from './bankData'

/** The word the reader is asked about first, and the word we gave it the most from. */
export const ASKED = 8
export const ANSWER = 2

export const LOOK_WORDS = ['The', 'old', 'dog', 'lay', 'by', 'the', 'door', 'because', 'he', 'was', 'tired']

/** For each word, the percentage it takes from itself and from earlier words (position: share). Each row adds to 100. */
export const LOOKS: Record<number, number>[] = [
  { 0: 100 },
  { 0: 20, 1: 80 },
  { 0: 10, 1: 35, 2: 55 },
  { 1: 10, 2: 60, 3: 30 },
  { 2: 10, 3: 45, 4: 45 },
  { 4: 40, 5: 60 },
  { 3: 10, 4: 30, 5: 20, 6: 40 },
  { 2: 15, 3: 40, 6: 10, 7: 35 },
  { 2: 75, 7: 10, 8: 15 },
  { 2: 25, 8: 45, 9: 30 },
  { 2: 40, 7: 10, 8: 30, 10: 20 },
]

export type Sentence = { id: string; name: string; words: string[]; clue: 'river' | 'money' }
export const SENTENCES_5: Sentence[] = [
  { id: 'river-first', name: 'River, then bank', words: 'We rowed across the river to the bank'.split(' '), clue: 'river' },
  { id: 'money-first', name: 'Money, then bank', words: 'She took her money to the bank'.split(' '), clue: 'money' },
  { id: 'river-after', name: 'Bank, then river', words: 'We sat on the bank of the river'.split(' '), clue: 'river' },
]

/** A word may only take from itself and the words before it, as in chatbots. */
export const canSee = (s: Sentence) => s.words.indexOf(s.clue) < s.words.indexOf('bank')

/** What "bank" looks like after taking `share` percent from the clue. One that cannot see it stays as it was. */
export const mixed = (s: Sentence, share: number) => BANK_MIX[s.clue].find((m) => m.share === (canSee(s) ? share : 0))!
