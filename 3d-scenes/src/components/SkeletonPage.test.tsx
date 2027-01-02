import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { fromSkeleton, type Skeleton } from '../content/skeleton'
import { SkeletonPage } from './SkeletonPage'

afterEach(cleanup)

const filled: Skeleton = {
  title: 'Sample',
  question: 'Why?',
  buildsOn: [],
  sections: [{ title: '3D Gaussians & friends', covers: ['first bullet'] }, { title: 'Second part' }],
  figures: [{ title: 'A figure', about: 'what it shows' }],
  widgets: [{ title: 'A widget' }],
  code: [{ title: 'A snippet' }],
  inTheWild: [{ title: 'A real use' }],
  checks: ['A question?'],
}

describe('SkeletonPage', () => {
  it('shows every planned item, with heading ids matching the registry', () => {
    const { container, getByText } = render(
      <MemoryRouter>
        <SkeletonPage skeleton={filled} />
      </MemoryRouter>,
    )
    expect([...container.querySelectorAll('h3')].map((h) => h.id)).toEqual(fromSkeleton(filled).headings.map((h) => h.id))
    expect(container.querySelector('h3')?.id).toBe('3d-gaussians-and-friends')
    for (const t of ['Skeleton: not written yet', 'first bullet', 'A figure', 'what it shows', 'A widget', 'A snippet', 'A real use', 'A question?'])
      expect(getByText(t)).toBeDefined()
  })
})
