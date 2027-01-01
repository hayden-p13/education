// The words lesson 03 uses. "measurement" comes from the shared list, word for word.
import { findWord, type Word } from '../../track/mlTerms'

export const EMBEDDING: Word = {
  id: 'embedding',
  term: 'embedding',
  def: 'the list of numbers that stands for a word (or a piece of text) and gives it its position among the others',
  lesson: '03',
}

export const WORDS_03: Word[] = [{ ...findWord('measurement')!, lesson: '03' }, EMBEDDING]
