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

const entry = snowmanEntries[5]
const open = async () => {
  const view = render(
    <MemoryRouter initialEntries={[entry.path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByTestId('l6-match', {}, { timeout: 5000 })
  return view
}

describe('lesson 06', () => {
  it('takes 10 to 15 minutes, matches its table of contents and keeps code in the closed fold', async () => {
    const { container } = await open()
    expect(entry.minutes).toBeGreaterThanOrEqual(10)
    expect(entry.minutes).toBeLessThanOrEqual(15)
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
    for (const code of container.querySelectorAll('.prose pre')) expect(code.closest('details.peek')).not.toBeNull()
  })
  it('reports a match only for a different block with the same tracing', async () => {
    await open()
    const says = () => screen.getByTestId('l6-match').textContent
    const set = (id: string, v: number) => fireEvent.change(screen.getByTestId(id), { target: { value: String(v) } })
    expect(says()).toContain('too big')
    set('l6-size', 6)
    expect(says()).toContain('A match')
    expect(says()).toContain('6 cm wide, 30 cm away')
    set('l6-dist', 20)
    set('l6-size', 4)
    expect(says()).toContain('the first block again')
    set('l6-size', 3)
    expect(says()).toContain('too small')
  })
  it('gives a width with the coin and never changes the photo with the stack', async () => {
    const { container } = await open()
    const photo = () => container.querySelector('.l6-photo')!.innerHTML
    expect(screen.getByTestId('l6-ruler').textContent).toContain('Nothing here says')
    fireEvent.click(screen.getByRole('button', { name: 'Lay a coin on the table' }))
    expect(screen.getByTestId('l6-ruler').textContent).toContain('about 12 cm wide')
    const before = photo()
    for (const [name, width] of [['1 pancake', '11.5'], ['3 pancakes', '10.6'], ['5 pancakes', '9.6']]) {
      fireEvent.click(screen.getByRole('button', { name }))
      expect(screen.getByTestId('l6-stack').textContent).toContain(`${width} cm wide`)
      expect(photo()).toBe(before)
    }
  })
})
