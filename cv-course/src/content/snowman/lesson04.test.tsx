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

const entry = snowmanEntries[3]
const open = async () => {
  const view = render(
    <MemoryRouter initialEntries={[entry.path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByTestId('count', {}, { timeout: 5000 })
  return view
}

describe('lesson 04', () => {
  it('takes 10 to 15 minutes, matches its table of contents and keeps code in the closed fold', async () => {
    const { container } = await open()
    expect(entry.minutes).toBeGreaterThanOrEqual(10)
    expect(entry.minutes).toBeLessThanOrEqual(15)
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
    for (const code of container.querySelectorAll('.prose pre')) expect(code.closest('details.peek')).not.toBeNull()
  })
  it('measures a box chosen by button or keyboard against the marked one', async () => {
    await open()
    const says = () => screen.getByTestId('mug-overlap').textContent
    expect(says()).toContain('draw a box first')
    fireEvent.click(screen.getByRole('button', { name: 'Much too big' }))
    expect(says()).toBe('Overlap: 40%')
    fireEvent.click(screen.getByRole('button', { name: 'Handle left out' }))
    expect(says()).toBe('Overlap: 70%')
    fireEvent.keyDown(screen.getByRole('application'), { key: 'ArrowDown' })
    expect(says()).not.toBe('Overlap: 70%')
    fireEvent.click(screen.getByRole('button', { name: 'Erase the box' }))
    expect(says()).toContain('draw a box first')
  })
  it('counts the cans as the slider moves', async () => {
    await open()
    const count = () => screen.getByTestId('count').textContent
    const set = (v: number) => fireEvent.change(screen.getByRole('slider'), { target: { value: String(v) } })
    const says = () => screen.getByTestId('shelf-says').textContent
    expect(count()).toBe('16')
    set(5)
    expect(count()).toBe('4')
    expect(says()).toContain('Too low')
    set(40)
    expect(count()).toBe('8')
    expect(says()).toContain('With no box: 1 can. With two or more boxes: 1 can.')
    expect(says()).toContain('boxes are wrong')
    set(70)
    expect(count()).toBe('9')
    expect(says()).toContain('Too high')
  })
})
