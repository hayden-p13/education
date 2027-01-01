// This course's Ms. Snowman list, lesson 02, and how the track sits beside the full course.
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { routePages } from '../../../scripts/readingTime'
import { lessonMeta } from '../../../scripts/lessonMeta.mjs'
import { App } from '../../app/App'
import { inTrack, track } from '../../app/track'
import { buildTrackIndex } from '../../app/trackSearch'
import { findMlRoute } from '../../track/mlRoutes'
import { sentenceCount } from '../../track/sentenceCount'
import { allEntries, findEntry } from '../registry'
import { snowmanEntries } from '.'

afterEach(() => {
  cleanup()
  localStorage.clear()
})
window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
window.scrollTo = () => {}
Element.prototype.scrollIntoView ??= () => {}

const app = (at: string) =>
  render(
    <MemoryRouter initialEntries={[at]}>
      <App />
    </MemoryRouter>,
  )
const LESSON = '/snowman/02-spotting-edges'
const lesson02 = async () => {
  const view = app(LESSON)
  await screen.findByTestId('response', {}, { timeout: 5000 })
  return view
}

describe('the lesson list', () => {
  it('has eleven lessons under /snowman, numbered in order, building only on earlier ones', () => {
    expect(snowmanEntries.map((e) => e.number)).toEqual(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'])
    snowmanEntries.forEach((e, i) => {
      expect(e.path.startsWith(`/snowman/${e.number}-`), e.path).toBe(true)
      const earlier = snowmanEntries.slice(0, i).map((x) => x.path)
      for (const p of [...(e.prereqs ?? []), ...(e.reminder?.here ?? [])]) expect(earlier, `${e.path} builds on ${p}`).toContain(p)
    })
  })
  it('keeps each reminder to two sentences and points at real ML lessons', () => {
    for (const e of snowmanEntries.filter((x) => x.reminder)) {
      expect(sentenceCount(e.reminder!.text), e.path).toBeLessThanOrEqual(2)
      for (const p of e.reminder!.ml ?? []) expect(findMlRoute(p), `${e.path} -> ${p}`).toBeDefined()
    }
  })
  it('goes deeper only into full lessons that exist', () => {
    for (const e of snowmanEntries) for (const p of e.deeper) expect(findEntry(p), `${e.path} -> ${p}`).toBeDefined()
  })
  it('estimates written lessons at 15 minutes or less', () => {
    for (const e of snowmanEntries.filter((x) => x.Component)) expect(e.minutes, e.path).toBeLessThanOrEqual(15)
    expect(snowmanEntries[1].minutes).toBeGreaterThan(5)
  })
})

describe('the full course beside the track', () => {
  it('keeps its own list, and the home page count leaves the track out', () => {
    expect(allEntries.some((e) => e.path.startsWith('/snowman'))).toBe(false)
    expect(lessonMeta('src/content').lessons).toBe(allEntries.length)
  })
  it('has no full page using the track, so the track rules for reading time cannot touch it', async () => {
    const { readFileSync } = await import('node:fs')
    for (const [path, file] of routePages(process.cwd())) {
      if (path.startsWith('/snowman')) continue
      expect(readFileSync(file, 'utf8'), path).not.toMatch(/<Peek|<PyStep|from ['"][./]*track\//)
    }
  })
  it('lists "Simpler version" only for written lessons that name the page', () => {
    expect(track.simplerFor('/course/02-1-filters-and-edges').map((e) => e.number)).toEqual(['02'])
    expect(track.simplerFor('/course/00-the-map').map((e) => e.number)).toEqual(['01'])
    expect(track.simplerFor('/course/04-1-convolutional-networks').map((e) => e.number)).toEqual(['03'])
    expect(track.simplerFor('/course/05-1-how-detectors-work').map((e) => e.number)).toEqual(['04'])
    expect(track.simplerFor('/course/06-1-segmentation-models').map((e) => e.number)).toEqual(['05'])
    expect(track.simplerFor('/course/01-1-the-camera-model').map((e) => e.number)).toEqual(['06'])
    expect(track.simplerFor('/course/03-1-two-view-geometry').map((e) => e.number)).toEqual(['07'])
    expect(track.simplerFor('/course/07-1-motion-and-tracking')).toEqual([])
  })
  it('shows the switch and both links', async () => {
    app('/course/02-1-filters-and-edges')
    expect((await screen.findByRole('link', { name: 'Ms. Snowman' })).getAttribute('href')).toBe(LESSON)
    expect(screen.getByRole('complementary', { name: 'Simpler version' }).querySelector('a')!.getAttribute('href')).toBe(LESSON)
    expect(screen.getByRole('button', { name: 'Advanced mode' })).toBeDefined()
    cleanup()
    await lesson02()
    expect(screen.getByRole('link', { name: 'Full' }).getAttribute('href')).toBe('/course/02-1-filters-and-edges')
    expect(screen.getByRole('complementary', { name: 'Go deeper' }).querySelector('a')!.textContent).toBe('02.1 Filters and edges')
    expect(screen.queryByRole('button', { name: 'Advanced mode' })).toBeNull()
  })
  it('counts progress apart', async () => {
    await lesson02()
    fireEvent.click(screen.getByRole('button', { name: 'Mark as done' }))
    expect(localStorage.getItem('cv-course-snowman-progress-v1')).toContain(LESSON)
    expect(localStorage.getItem('cv-course-progress-v1') ?? '').not.toContain('/snowman')
  })
  it('searches the list the reader is in', () => {
    const items = buildTrackIndex()
    expect(items.every((i) => i.path.startsWith('/snowman') || i.path === '/glossary')).toBe(true)
    expect(items.filter((i) => i.kind === 'page')).toHaveLength(11)
    expect(inTrack('/glossary', '#sm-edge')).toBe(true)
    expect(inTrack('/glossary', '#homography')).toBe(false)
  })
  it('shows plain words for a lesson’s new word', async () => {
    app('/glossary#sm-edge')
    expect(await screen.findByRole('heading', { level: 1, name: 'Words' })).toBeDefined()
  })
})

describe('lessons 01 to 07', () => {
  it.each(snowmanEntries.slice(0, 7).map((e) => [e.number, e] as const))('%s has headings that match its page, and runs 15 minutes at most', async (_, e) => {
    const { container } = app(e.path)
    await screen.findByRole('heading', { level: 3, name: new RegExp(e.headings[0].text.replace(/[?]/g, '\\?')) }, { timeout: 5000 })
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(e.headings.map((h) => h.id))
    expect(e.minutes).toBeGreaterThanOrEqual(9)
    expect(e.minutes).toBeLessThanOrEqual(15)
  })
})

describe('"Explain it out loud"', () => {
  const words = (s: string) => s.split(/\s+/).filter(Boolean).length
  const banned =
    /\d|%|\b(slider|click|tap|button|screen|above|below|page|widget|toy|stencil|pixel|mask|percent|score[ds]? of|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|half|dozen|twice|double)\b/i
  const written = snowmanEntries.filter((x) => x.Component).map((e) => [e.number, e] as const)
  it.each(written)('lesson %s has it: short, speakable, with no numbers and nothing that needs the page', async (_, e) => {
    const { container } = app(e.path)
    await screen.findByRole('heading', { level: 3, name: /Explain it out loud/ }, { timeout: 5000 })
    const box = container.querySelector('.explain')!
    const text = (part: string) => [...box.querySelectorAll(`[data-part="${part}"]`)].map((n) => n.textContent!)
    expect(words(text('say')[0])).toBeGreaterThanOrEqual(80)
    expect(words(text('say')[0])).toBeLessThanOrEqual(130)
    expect(text('try')).toHaveLength(1)
    expect(text('ask').length).toBeGreaterThanOrEqual(1)
    expect(text('ask').length).toBeLessThanOrEqual(2)
    for (const a of text('answer')) expect(sentenceCount(a), a).toBe(2)
    expect(sentenceCount(text('remember')[0])).toBe(1)
    for (const part of box.querySelectorAll('p')) expect(part.textContent).not.toMatch(banned)
    expect(container.querySelector('.tell')).toBeNull()
  })
})

describe('lesson 02', () => {
  it('renders in order, with ids that match its table of contents and code only in the closed fold', async () => {
    const { container } = await lesson02()
    expect([...container.querySelectorAll('.prose h3')].map((h) => h.id)).toEqual(snowmanEntries[1].headings.map((h) => h.id))
    const order = ['#slide-the-stencil', '.analogy-main', '.analogy-breaks', '#grain-lab', '.trust', '.explain', 'details.peek']
    const nodes = order.map((s) => container.querySelector(s)!)
    nodes.slice(1).forEach((n, i) => expect(nodes[i].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING, order[i + 1]).toBeTruthy())
    expect(container.querySelector('details.peek')!.hasAttribute('open')).toBe(false)
    for (const code of container.querySelectorAll('.prose pre')) expect(code.closest('details.peek')).not.toBeNull()
  })
  it('moves the stencil by button and key, and shows the sum', async () => {
    await lesson02()
    const response = () => screen.getByTestId('response').textContent
    expect(response()).toBe('0')
    fireEvent.click(screen.getByRole('button', { name: 'Edge of the plate' }))
    expect(response()).toBe('60')
    fireEvent.click(screen.getByRole('button', { name: 'Edge of the shadow' }))
    expect(response()).toBe('−75')
    fireEvent.click(screen.getByRole('button', { name: 'Stripe on the cloth' }))
    expect(response()).toBe('54')
    fireEvent.keyDown(screen.getByRole('application'), { key: 'ArrowLeft', shiftKey: true })
    // five squares left of the stripe's edge: bare cloth
    expect(response()).toBe('0')
  })
  it('answers the guess with the shadow', async () => {
    const { container } = await lesson02()
    expect(container.querySelector('.guess-a')!.textContent).toBe('')
    fireEvent.click(screen.getByRole('button', { name: 'The plate’s edge' }))
    expect(container.querySelector('.guess-a')!.textContent).toContain('The shadow wins: 75 against 60')
  })
  it('lets grain fool the stencil, and smoothing rescue it', async () => {
    await lesson02()
    const value = (id: string) => Number(screen.getByTestId(id).textContent)
    expect(value('s-bare')).toBe(0)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '8' } })
    const grainy = value('s-bare')
    expect(grainy).toBeGreaterThan(35)
    fireEvent.click(screen.getByRole('button', { name: 'A little' }))
    expect(value('s-bare')).toBeLessThan(grainy / 2)
    expect(value('s-shadow')).toBeGreaterThan(value('s-plate'))
    fireEvent.click(screen.getByRole('button', { name: /Top against bottom/ }))
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Not at all' }))
    expect(value('s-shadow')).toBeLessThan(30)
  })
})
