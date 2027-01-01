import { describe, expect, it } from 'vitest'
import { WORDS } from '../content/glossary/words'
import { snowmanEntries } from '../content/snowman'
import { buildIndex, search } from './searchIndex'

describe('search', () => {
  const index = buildIndex(snowmanEntries, WORDS)
  it('finds lessons, sections and words', () => {
    expect(search(index, 'phone guess')[0].path).toBe('/snowman/01-guess-the-next-word')
    expect(search(index, 'analogy breaks')[0].hash).toBe('where-the-analogy-breaks')
    expect(search(index, 'probability')[0]).toMatchObject({ kind: 'term', hash: 'probability' })
    expect(search(index, 'zzz')).toEqual([])
  })
})
