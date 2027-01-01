import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '../../app/App'
import { findMlRoute } from '../../track/mlRoutes'
import { findWord } from '../../track/mlTerms'
import { sentenceCount } from '../../track/sentenceCount'
import { FULL_PLAN } from '../fullPlan'
import { WORDS } from '../glossary/words'
import { fullEntries } from '../registry'
import { snowmanEntries } from '.'

afterEach(cleanup)
// jsdom has no media queries
window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
window.scrollTo = () => {}

const app = (at: string) =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <App />
    </MemoryRouter>,
  )

const LESSON = '/snowman/01-guess-the-next-word'
const PIECES = '/snowman/02-pieces-of-words'
const MAP = '/snowman/03-a-map-of-meaning'
const THREAD = '/snowman/04-losing-the-thread'
const WORDS_MATTER = '/snowman/05-which-words-matter'
const open = async () => {
  const view = app(LESSON)
  await screen.findByTestId('message', {}, { timeout: 4000 })
  return view
}
const word = (w: string) => document.querySelector<HTMLButtonElement>(`#next-word [data-word="${w}"]`)!
const message = () => screen.getByTestId('message').textContent
const button = (name: string | RegExp) => screen.getByRole('button', { name })

describe('the track', () => {
  it('has twelve lessons, building only on earlier ones, with short reminders', () => {
    expect(snowmanEntries).toHaveLength(12)
    snowmanEntries.forEach((e, i) => {
      expect(e.number).toBe(String(i + 1).padStart(2, '0'))
      expect(e.path.startsWith(`/snowman/${e.number}-`), e.path).toBe(true)
      const earlier = snowmanEntries.slice(0, i).map((x) => x.path)
      for (const p of [...(e.prereqs ?? []), ...(e.reminder?.here ?? [])]) expect(earlier, `${e.path} builds on ${p}`).toContain(p)
      if (e.reminder) expect(sentenceCount(e.reminder.text), e.path).toBeLessThanOrEqual(2)
      for (const p of e.reminder?.ml ?? []) expect(findMlRoute(p), p).toBeDefined()
    })
  })
  it('only goes deeper into planned lessons', () => {
    const planned = new Set(FULL_PLAN.map((f) => f.path))
    for (const e of snowmanEntries) for (const p of e.deeper) expect(planned, `${e.path} -> ${p}`).toContain(p)
    for (const f of fullEntries) expect(planned).toContain(f.path)
  })
  it('estimates written lessons at 15 minutes or less', () => {
    const written = snowmanEntries.filter((x) => x.Component)
    expect(written.map((e) => e.path)).toEqual([LESSON, PIECES, MAP, THREAD, WORDS_MATTER])
    for (const e of written) {
      expect(e.minutes, e.path).toBeGreaterThan(5)
      expect(e.minutes, e.path).toBeLessThanOrEqual(15)
    }
  })
  it('uses the shared definition of a shared word', () => {
    expect(WORDS.find((w) => w.id === 'model')!.def).toBe(findWord('model')!.def)
  })
})

describe('the app', () => {
  it('opens on the track, with no switch', async () => {
    app('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Tokens to Agents' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Full' })).toBeNull()
    expect(screen.getAllByText('Coming soon')).toHaveLength(7)
  })

  it('renders lesson 01 play first, with ids that match its table of contents', async () => {
    const { container } = await open()
    const entry = snowmanEntries[0]
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(entry.headings.map((h) => h.id))
    const order = ['#next-word', '.analogy-main', '.analogy-breaks', '#coverage', '#beat-the-tally', '.trust', '.tell', 'details.peek']
    const nodes = order.map((s) => container.querySelector(s)!)
    nodes.slice(1).forEach((n, i) => expect(nodes[i].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING, order[i + 1]).toBeTruthy())
    expect(container.querySelector('details.peek')!.hasAttribute('open')).toBe(false)
    expect(container.querySelector('.katex-error')).toBeNull()
    for (const id of container.querySelectorAll('.new-word a')) expect(WORDS.map((w) => w.id)).toContain(id.getAttribute('href')!.split('#')[1])
  })

  it.each([
    [PIECES, 1, 'pieces'],
    [MAP, 2, 'map-status'],
    [THREAD, 3, 'note-short-word'],
    [WORDS_MATTER, 4, 'look-status'],
  ])('renders %s with ids that match its table of contents', async (path, i, ready) => {
    const { container } = app(path as string)
    await screen.findByTestId(ready as string, {}, { timeout: 4000 })
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(snowmanEntries[i as number].headings.map((h) => h.id))
    expect(container.querySelector('details.peek')?.hasAttribute('open') ?? false).toBe(false)
    expect(container.querySelector('.katex-error')).toBeNull()
    for (const link of container.querySelectorAll('.new-word a')) expect(WORDS.map((w) => w.id)).toContain(link.getAttribute('href')!.split('#')[1])
  })

  it('writes a sentence by tapping words, and undoes it', async () => {
    await open()
    fireEvent.click(word('I'))
    fireEvent.click(word('will'))
    expect(message()).toBe('I will')
    fireEvent.click(button('Undo'))
    expect(message()).toBe('I')
    fireEvent.click(button('Start over'))
    expect(message()).toContain('Tap a word')
  })

  it('runs out three words back, and recovers two words back', async () => {
    await open()
    fireEvent.click(button('Show me where it gets stuck'))
    expect(message()).toBe('I will bring some soup for the')
    expect(screen.getByTestId('seen-3').textContent).toBe('never seen')
    expect(screen.getByTestId('stuck').textContent).toContain('It has run out')
    fireEvent.click(button('Look back only 2 words'))
    expect(screen.queryByTestId('stuck')).toBeNull()
    expect(document.querySelectorAll('#next-word [data-word]').length).toBeGreaterThan(1)
  })

  it('finishes a sentence and says whether it was copied', async () => {
    await open()
    fireEvent.click(button('Let it finish'))
    expect(message()).not.toContain('Tap a word')
    expect(screen.getByText(/already in its text|nowhere in its text|stopped before the end/)).toBeDefined()
    expect(button('Undo').hasAttribute('disabled')).toBe(false)
  })

  it('shows every word on request', async () => {
    await open()
    const before = document.querySelectorAll('#next-word [data-word]').length
    fireEvent.click(button(/other words: show them/))
    expect(document.querySelectorAll('#next-word [data-word]').length).toBeGreaterThan(before)
  })

  it('plays the guessing game to the end and keeps score', async () => {
    await open()
    const quiz = () => document.querySelector('#beat-the-tally')!
    const answers = ['well', 'charge', 'beach', 'warm', 'table', 'run', 'return', 'dinner']
    for (const [i, a] of answers.entries()) {
      fireEvent.click([...quiz().querySelectorAll('button.option')].find((b) => b.textContent === a)!)
      expect(screen.getByTestId('you').textContent).toBe(String(i + 1))
      fireEvent.click(button(i === answers.length - 1 ? 'See the score' : 'Next sentence'))
    }
    expect(screen.getByTestId('quiz-end').textContent).toContain('You got 8 of 8')
    expect(Number(screen.getByTestId('tally').textContent)).toBeLessThan(5)
    fireEvent.click(button('Play again'))
    expect(screen.getByTestId('you').textContent).toBe('0')
  })
})
