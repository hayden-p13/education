import { render, waitFor } from '@testing-library/react'
import { Suspense } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { allEntries, isSkeleton } from './registry'

describe('page headings', () => {
  for (const entry of allEntries) {
    it(`${entry.path} renders the h3 ids listed in index.ts`, async () => {
      const Page = entry.Component
      const { container, unmount } = render(
        <MemoryRouter>
          <Suspense fallback={null}>
            <Page />
          </Suspense>
        </MemoryRouter>,
      )
      await waitFor(() => expect(container.firstElementChild).not.toBeNull(), { timeout: 15000 })
      expect(container.querySelectorAll('.katex-error'), 'katex errors').toHaveLength(0)
      expect([...container.querySelectorAll('h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
      expect(container.textContent?.includes('Skeleton: not written yet')).toBe(isSkeleton(entry))
      unmount()
    }, 30000)
  }
})
