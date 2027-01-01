// The words lesson 05 adds to the shared ones.
import type { Word } from '../../track/mlTerms'

export const ATTENTION: Word = {
  id: 'attention',
  term: 'attention',
  def: 'the step in which each piece of text takes in information from other pieces, more from some and less from others',
  lesson: '05',
}

export const TRANSFORMER: Word = {
  id: 'transformer',
  term: 'transformer',
  def: 'a neural network built by stacking attention steps and other steps, layer upon layer',
  lesson: '05',
}

export const WORDS_05: Word[] = [ATTENTION, TRANSFORMER]
