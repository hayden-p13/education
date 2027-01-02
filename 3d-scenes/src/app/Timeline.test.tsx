import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { findEntry } from '../content/registry'
import { MILESTONES } from '../content/timeline'
import { Timeline } from './Timeline'

afterEach(cleanup)

describe('timeline', () => {
  it('is in date order and links only to real lessons', () => {
    const years = MILESTONES.map((m) => Number(m.when.slice(-4)))
    expect(years).toEqual([...years].sort((a, b) => a - b))
    for (const m of MILESTONES) expect(findEntry(m.lesson!), m.title).toBeDefined()
  })

  it('opens sources safely and loads nothing from outside', () => {
    const { container } = render(
      <MemoryRouter>
        <Timeline />
      </MemoryRouter>,
    )
    const links = screen.getAllByRole('link', { name: /^Source:/ })
    expect(links).toHaveLength(MILESTONES.length)
    for (const a of links) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\//)
      expect(a.getAttribute('target')).toBe('_blank')
      expect(a.getAttribute('rel')).toBe('noopener noreferrer')
    }
    expect(container.querySelectorAll('img, iframe, script, link, video, source, [src]')).toHaveLength(0)
  })
})
