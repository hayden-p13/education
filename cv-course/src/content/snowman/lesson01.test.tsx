import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { estimatePage } from '../../../scripts/readingTime'
import GridOfNumbers from './pages/GridOfNumbers'

afterEach(cleanup)

const page = () =>
  render(
    <MemoryRouter>
      <GridOfNumbers />
    </MemoryRouter>,
  )
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))

describe('lesson 01', () => {
  it('takes 10 to 15 minutes', () => {
    const { minutes, widgets } = estimatePage(`${process.cwd()}/src/content/snowman/pages/GridOfNumbers.tsx`)
    expect(widgets).toBe(3)
    expect(minutes).toBeGreaterThanOrEqual(10)
    expect(minutes).toBeLessThanOrEqual(15)
  })
  it('plays first, then explains, with code only in the closed fold', () => {
    const { container } = page()
    const order = ['#tiny-picture', '.analogy-main', '.analogy-breaks', '#apple-detail', '#color-numbers', '.trust', '.explain', 'details.peek']
    const nodes = order.map((s) => container.querySelector(s)!)
    nodes.slice(1).forEach((n, i) => expect(nodes[i].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING, order[i + 1]).toBeTruthy())
    for (const code of container.querySelectorAll('pre')) expect(code.closest('details.peek')).not.toBeNull()
  })
  it('hides the shades at first, then changes a square’s number and shade together', () => {
    page()
    const cell = () => screen.getByRole('button', { name: /^row 4, column 4:/ })
    expect(cell().textContent).toBe('27')
    expect(cell().getAttribute('style')).toBeNull()
    press('Numbers and shades')
    fireEvent.change(screen.getByRole('slider', { name: 'The square in row 4, column 4' }), { target: { value: '100' } })
    expect(cell().textContent).toBe('100')
    expect(cell().style.background).toContain('255, 255, 255')
    press('Put the numbers back')
    expect(cell().textContent).toBe('27')
  })
  it('changes every number with the brightness slider', () => {
    page()
    const patch = () => [...screen.getByTestId('patch').children].map((c) => Number(c.textContent))
    const before = patch()
    fireEvent.change(screen.getByRole('slider', { name: 'Brightness' }), { target: { value: '10' } })
    expect(patch()).toEqual(before.map((v) => v + 10))
    expect(screen.getByTestId('count').textContent).toContain('All 16 have changed')
    fireEvent.change(screen.getByRole('slider', { name: 'Detail' }), { target: { value: '3' } })
    expect(screen.getByTestId('count').textContent).toContain('All 1,024 have changed')
  })
  it('shows one number for apple and leaf, then three that differ', () => {
    page()
    const numbers = () => screen.getByTestId('numbers').textContent!
    const one = () => Number(numbers().match(/One number: (\d+)/)![1])
    const apple = one()
    press('Pick the leaf')
    expect(Math.abs(one() - apple)).toBeLessThanOrEqual(3)
    press('Color')
    expect(numbers()).toContain('Red 40, green 122')
    fireEvent.change(screen.getByRole('slider', { name: 'Red' }), { target: { value: '255' } })
    expect(numbers()).toContain('Red 255')
  })
})
