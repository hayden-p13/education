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

const entry = snowmanEntries[4]
const open = async () => {
  const view = render(
    <MemoryRouter initialEntries={[entry.path]}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByTestId('l5-says', {}, { timeout: 5000 })
  return view
}
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

describe('lesson 05', () => {
  it('takes 10 to 15 minutes and matches its table of contents', async () => {
    const { container } = await open()
    expect(entry.minutes).toBeGreaterThanOrEqual(10)
    expect(entry.minutes).toBeLessThanOrEqual(15)
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
    for (const code of container.querySelectorAll('.prose pre')) expect(code.closest('details.peek')).not.toBeNull()
    expect(container.textContent).toContain('A hand-made toy, not a real model')
  })
  it('lifts, adds and removes by button', async () => {
    await open()
    const count = () => screen.getByTestId('l5-count').textContent
    expect(count()).toContain('pixels')
    expect(screen.getByTestId('l5-says').textContent).toContain('already lifted')
    const start = count()
    click('The apple')
    expect(count()).toContain('appears here')
    click('The mug')
    const mug = count()
    click('The mug’s handle')
    expect(count()).not.toBe(mug)
    expect(screen.getByTestId('l5-says').textContent).toContain('added')
    click('The mug’s handle')
    expect(screen.getByTestId('l5-says').textContent).toContain('taken out')
    click('Start over')
    expect(count()).toBe(start)
  })
  it('counts one patch when the apples touch, two when they are told apart or moved apart', async () => {
    await open()
    const counted = () => screen.getByTestId('l5-apples').textContent
    expect(counted()).toContain('Apples counted: 1')
    click(/apple 2/)
    expect(counted()).toContain('Apples counted: 2')
    click(/All/)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '3' } })
    expect(counted()).toContain('Apples counted: 2')
  })
})
