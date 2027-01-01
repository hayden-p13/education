// Every technical word the written lessons use. Shared words come from the track's list, word for word.
import { findWord, type Word } from '../../track/mlTerms'
import { WORDS_02 } from './words02'
import { WORDS_03 } from './words03'
import { WORDS_04 } from './words04'
import { WORDS_05 } from './words05'

const shared = (id: string, lesson: string): Word => ({ ...findWord(id)!, lesson })

export const LANGUAGE_MODEL: Word = {
  id: 'language-model',
  term: 'language model',
  def: 'a model that gives every possible next word a chance of coming next',
  lesson: '01',
}

export const PROBABILITY: Word = {
  id: 'probability',
  term: 'probability',
  aka: undefined,
  def: 'a chance, written here as a percentage; the chances of all the possible next words add up to 100%',
  lesson: '01',
}

export const WORDS: Word[] = [shared('model', '01'), LANGUAGE_MODEL, PROBABILITY, ...WORDS_02, ...WORDS_03, shared('neural-network', '04'), ...WORDS_04, shared('layer', '05'), ...WORDS_05]
