// The lesson page, rendered and played. Written without JSX so it can sit beside the other map tests.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { WORDS_03 } from '../../glossary/words03'
import MapOfMeaning from '../pages/MapOfMeaning'

afterEach(cleanup)

const HEADINGS = [
  'Find a word’s neighbors',
  'Put a new word on the map',
  'Where a position comes from',
  'Close does not mean the same',
  'Where the analogy breaks',
  'Why it helps',
  'What to trust',
  'Tell a friend',
]

const open = () => render(createElement(MemoryRouter, null, createElement(MapOfMeaning)))
const pick = (id: string, word: string) => {
  const select = document.querySelector<HTMLSelectElement>(id)!
  const option = [...select.options].find((o) => o.text === word)!
  fireEvent.change(select, { target: { value: option.value } })
}
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const status = () => screen.getByTestId('place-status').textContent

describe('lesson 03', () => {
  it('has its headings in order, play first, and defines its new words', () => {
    const { container } = open()
    expect([...container.querySelectorAll('h3')].map((h) => h.textContent!.replace(/#$/, ''))).toEqual(HEADINGS)
    const order = ['#map-explore', '#map-place', '.analogy-main', '.trust', '.tell', 'details.peek'].map((s) => container.querySelector(s)!)
    order.slice(1).forEach((n, i) => expect(order[i].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy())
    expect(container.querySelector('details.peek')!.hasAttribute('open')).toBe(false)
    expect(container.querySelector('.katex-error')).toBeNull()
    for (const a of container.querySelectorAll('.new-word a')) expect(WORDS_03.map((w) => w.id)).toContain(a.getAttribute('href')!.split('#')[1])
  })

  it('lists a picked word’s neighbors, and walks on from one of them', () => {
    open()
    pick('#map-explore-pick', 'dog')
    expect(screen.getByRole('list', { name: 'Nearest neighbors of dog' }).textContent).toBe('cathorsepigbearwolfrabbit')
    fireEvent.click(button('cat'))
    expect(screen.getByRole('list', { name: 'Nearest neighbors of cat' })).toBeDefined()
  })

  it('colors the dots on request, says who chose the kinds, and shows one kind alone', () => {
    open()
    expect(screen.queryByTestId('map-surprise')).toBeNull()
    fireEvent.click(button('Color by kind'))
    expect(screen.getByTestId('map-surprise').textContent).toContain('never told the kinds')
    expect(document.querySelectorAll('#map-explore .map-label.kind')).toHaveLength(7)
    fireEvent.click(document.querySelector<HTMLButtonElement>('#map-explore .map-legend button')!)
    expect(document.querySelectorAll('#map-explore .map-stage .faded').length).toBeGreaterThan(100)
    fireEvent.click(button('Color by kind'))
    expect(document.querySelector('#map-explore .map-legend')).toBeNull()
  })

  it('places the three new words by keyboard and reveals their neighbors', () => {
    open()
    for (const word of ['puppy', 'cold', 'sell']) {
      expect(status()).toContain(`${word} is not on the map yet`)
      expect(button('Show its real neighbors').hasAttribute('disabled')).toBe(true)
      fireEvent.keyDown(button(new RegExp(`^Your spot for ${word}`)), { key: 'ArrowLeft' })
      expect(status()).toContain(`${word} is now next to`)
      fireEvent.click(button('Show its real neighbors'))
      expect(status()).toContain(`The real neighbors of ${word} are`)
      expect(screen.getByTestId('verdict').textContent).toMatch(/neighborhood|close to some|somewhere else/)
      fireEvent.click(button(word === 'sell' ? 'Start again' : 'Try the next word'))
    }
    expect(status()).toContain('puppy is not on the map yet')
  })
})
