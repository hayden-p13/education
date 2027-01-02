import { describe, expect, it } from 'vitest'
import type { RouteEntry } from '../content/types'
import { allEntries } from '../content/registry'
import { buildIndex, search } from './searchIndex'
import type { Intuition } from '../content/intuitions/types'
import type { GlossaryTerm } from '../content/glossary'

const Component = (() => null) as unknown as RouteEntry['Component']
const entries: RouteEntry[] = [
  { path: '/course/10-eigenvectors', part: 1, order: 10, number: '10', title: 'Eigenvectors', chips: ['eigen'], headings: [{ id: 'eigenvalues', text: 'Spectrum and eigenvalues' }, { id: 'diagonalization', text: 'Diagonalization' }, { id: 'the-eigen-equation', text: 'Why eigen directions matter' }], Component },
  { path: '/course/07-least-squares', part: 1, order: 7, number: '07', title: 'Least squares', headings: [{ id: 'residuals', text: 'From residuals to a fit' }], Component },
  { path: '/course/03-camera-matrix', part: 1, order: 1, number: '03', title: 'The camera matrix', headings: [], Component },
]
const index = buildIndex(entries)

describe('search index', () => {
  it('indexes pages and headings with anchors', () => {
    expect(index).toHaveLength(7)
    const h = index.find((i) => i.title === 'Spectrum and eigenvalues')
    expect(h).toMatchObject({ kind: 'heading', path: '/course/10-eigenvectors', hash: 'eigenvalues' })
  })
  it('returns nothing for an empty query', () => {
    expect(search(index, '   ')).toEqual([])
  })
  it('ranks the page above its headings for the same word', () => {
    const r = search(index, 'eigen')
    expect(r[0].kind).toBe('page')
    expect(r.map((x) => x.title)).toContain('Why eigen directions matter')
  })
  it('requires all tokens and ignores case', () => {
    expect(search(index, 'CAMERA matrix').map((x) => x.path)).toEqual(['/course/03-camera-matrix'])
    expect(search(index, 'eigen residuals')).toEqual([])
  })
  it('matches chips and numbers on pages', () => {
    expect(search(index, 'eigen')[0].path).toBe('/course/10-eigenvectors')
    expect(search(index, '07')[0].path).toBe('/course/07-least-squares')
  })
  it('respects the limit', () => {
    expect(search(index, 'e', 2)).toHaveLength(2)
  })
  it('indexes every lesson in the registry', () => {
    expect(buildIndex(allEntries).filter((i) => i.kind === 'page')).toHaveLength(20)
  })
  it('indexes glossary terms, with aliases, as links into the glossary page', () => {
    const terms: GlossaryTerm[] = [
      { id: 'null-space', term: 'Null space', aka: ['kernel'], def: 'All inputs a matrix sends to zero.', where: '/course/05a-column-and-null-space#x' },
      { id: 'spectral-norm', term: 'Spectral norm', def: 'The largest stretch of a matrix.', where: '/course/09-one-splat#x' },
    ]
    const idx = buildIndex(entries, terms)
    const r = search(idx, 'kernel')
    expect(r[0]).toMatchObject({ kind: 'term', title: 'Null space', path: '/glossary', hash: 'null-space' })
  })
  it('indexes intuitions as links into the intuitions page', () => {
    const ideas: Intuition[] = [{ id: 'soft-blobs', name: 'A scene is soft blobs', lesson: '/course/09-one-splat', summary: 's' }]
    const r = search(buildIndex(entries, [], ideas), 'soft blobs')
    expect(r[0]).toMatchObject({ kind: 'idea', path: '/intuitions', hash: 'soft-blobs' })
  })
})
