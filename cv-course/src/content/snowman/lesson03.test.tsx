import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '../../app/App'
import { snowmanEntries } from '.'

afterEach(() => {
  cleanup()
  localStorage.clear()
})
window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
window.scrollTo = () => {}
Element.prototype.scrollIntoView ??= () => {}

const entry = snowmanEntries[2]
const open = async () => {
  const view = render(
    <MemoryRouter initialEntries={[entry.path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByTestId('says', {}, { timeout: 5000 })
  return view
}
const score = (name: string, i = 0) => screen.getAllByTestId(`score-${name}`)[i].textContent

describe('lesson 03', () => {
  it('takes 10 to 15 minutes and matches its table of contents', async () => {
    const { container } = await open()
    expect(entry.minutes).toBeGreaterThanOrEqual(10)
    expect(entry.minutes).toBeLessThanOrEqual(15)
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
    for (const code of container.querySelectorAll('.prose pre')) expect(code.closest('details.peek')).not.toBeNull()
  })
  it('starts with the cat drawn and renames it by drawing', async () => {
    await open()
    expect(screen.getByTestId('says').textContent).toContain('The toy says: cat')
    fireEvent.click(screen.getAllByRole('button', { name: 'Giraffe' })[0])
    expect(screen.getByTestId('says').textContent).toContain('The toy says: cat')
    expect(score('cat')).toBe('7')
    fireEvent.click(screen.getByRole('button', { name: 'Blank page' }))
    expect(screen.getByTestId('says').textContent).toContain('Nothing drawn yet')
    const pad = screen.getByRole('application', { name: /Drawing pad/ })
    fireEvent.keyDown(pad, { key: ' ' })
    expect(screen.getByTestId('says').textContent).toContain('No part found yet')
  })
  it('drops the score when an ear is hidden, by button, and restores it', async () => {
    await open()
    fireEvent.click(screen.getByRole('button', { name: 'An ear' }))
    expect(score('cat', 1)).toBe('8')
    expect(screen.getByTestId('hide-says').textContent).toContain('fell')
    fireEvent.click(screen.getByRole('button', { name: 'Mouth and chin' }))
    expect(screen.getByTestId('hide-says').textContent).toContain('did not move')
    fireEvent.click(screen.getByRole('button', { name: 'Show everything' }))
    expect(score('cat', 1)).toBe('10')
  })
})
