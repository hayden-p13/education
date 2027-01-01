// The technical words of Ms. Snowman lesson 2.
import type { Word } from '../../track/mlTerms'

export const TOKEN: Word = {
  id: 'token',
  term: 'token',
  def: 'one of the pieces a language model cuts text into: a whole word, part of a word, or a single mark, often with the space before it',
  lesson: '02',
}

export const VOCABULARY: Word = {
  id: 'vocabulary',
  term: 'vocabulary',
  def: 'the fixed set of all the pieces a model can use, each with its own number',
  lesson: '02',
}

export const WORDS_02: Word[] = [TOKEN, VOCABULARY]
