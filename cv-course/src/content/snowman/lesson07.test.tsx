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

const entry = snowmanEntries[6]
const open = async () => {
  const view = render(
    <MemoryRouter initialEntries={[entry.path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByTestId('l7-match', {}, { timeout: 5000 })
  return view
}
const says = (id: string) => screen.getByTestId(id).textContent
const set = (name: string, v: number) => fireEvent.change(screen.getByRole('slider', { name }), { target: { value: String(v) } })

describe('lesson 07', () => {
  it('takes 10 to 15 minutes and matches its table of contents', async () => {
    const { container } = await open()
    expect(entry.minutes).toBeGreaterThanOrEqual(10)
    expect(entry.minutes).toBeLessThanOrEqual(15)
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
  })
  it('shows a bigger jump for a nearer mug, and the same small one for the clock', async () => {
    await open()
    set('Distance of the mug', 0.6)
    expect(says('l7-mug-jump')).toBe('47 pixels')
    expect(says('l7-clock-jump')).toBe('7 pixels')
    set('Distance of the mug', 2.5)
    expect(says('l7-mug-jump')).toBe('11 pixels')
    expect(says('l7-clock-jump')).toBe('7 pixels')
  })
  it('plays the gap, the paint and the frame', async () => {
    await open()
    expect(says('l7-match')).toContain('It jumped 14 pixels, so it is 1.2 m away')
    expect(says('l7-star')).toBe('Both cameras see it.')
    expect(says('l7-clock')).toContain('from 3.2 m to 5.3 m')
    set('Gap between the cameras', 0.3)
    expect(says('l7-star')).toContain('cannot see it at all')
    expect(says('l7-clock')).toContain('from 3.8 m to 4.2 m')
    fireEvent.click(screen.getByRole('button', { name: 'Plain mug' }))
    expect(says('l7-match')).toContain('Cannot tell')
    fireEvent.click(screen.getByRole('button', { name: 'Frame its left outline' }))
    expect(says('l7-match')).toContain('1.2 m away')
    fireEvent.click(screen.getByRole('button', { name: 'Frame bare wall' }))
    expect(says('l7-match')).toContain('Cannot tell')
  })
})
