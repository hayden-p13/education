// Headless checks in its own Chrome with a throwaway profile; never a personal browser.
// Every route x theme x width: console errors, outside requests, overflow; then every play in lessons 1 to 5
// is driven by real clicks and their mid-way states are photographed.
// usage: node scripts/headless/check.mjs <baseUrl ending in /> <outDir> [parts] [port]
//   parts: "all" (the default), or a comma list of lesson numbers 1 to 5 and "pages" (the pages that belong
//   to no written lesson). To run parts side by side, give each its own outDir and port.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, screenshot, sleep } from './cdp.mjs'

const [base, out, parts = 'all', port = '9351'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const LESSON = 'snowman/01-guess-the-next-word'
const ROUTES = ['', 'snowman', LESSON, 'snowman/02-pieces-of-words', 'snowman/03-a-map-of-meaning', 'snowman/04-losing-the-thread', 'snowman/05-which-words-matter', 'snowman/09-making-things-up', 'glossary', 'no-such-page']
const READY = { [LESSON]: '#beat-the-tally', 'snowman/02-pieces-of-words': '#pieces-glue', 'snowman/03-a-map-of-meaning': '#map-place', 'snowman/04-losing-the-thread': '#note-long', 'snowman/05-which-words-matter': '#bank-mix' }
const ML_LINKS = {
  [LESSON]: '01-learning-from-examples',
  'snowman/03-a-map-of-meaning': '02-things-as-numbers',
  'snowman/04-losing-the-thread': '06-neural-networks',
  'snowman/05-which-words-matter': '06-neural-networks',
}

const PARTS = parts === 'all' ? ['pages', '1', '2', '3', '4', '5'] : parts.split(',')
if (PARTS.some((p) => !/^(pages|[1-5])$/.test(p))) throw new Error('unknown part in ' + parts)
const partOf = (route) => route.match(/^snowman\/0([1-5])-/)?.[1] ?? 'pages'
const b = await launch(out, Number(port))
let errors = []
const outside = new Set()
b.on((m) => {
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'assert', 'warning'].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url ?? ''))
  if (m.method === 'Network.requestWillBeSent') {
    const url = m.params.request.url
    if (!url.startsWith(new URL(base).origin) && !url.startsWith('data:') && url !== 'about:blank') outside.add(url)
  }
})
await b.send('Network.enable')

let fail = 0
let checks = 0
const check = (ok, what) => {
  checks++
  if (!ok) {
    fail++
    console.log('FAIL', what)
  }
}

const go = async (route, ready = 'h1') => {
  await b.send('Page.navigate', { url: base + route })
  for (let i = 0; i < 60; i++) {
    await sleep(100)
    if (await b.evaluate(`document.readyState === 'complete' && !!document.querySelector('${ready}')`)) break
  }
  await sleep(400)
}
const overflow = () => b.evaluate(`(() => {
  const W = document.documentElement.clientWidth
  const inScroller = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowX)) return true; return false }
  const wide = [...document.querySelectorAll('main *, header *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > W + 1 && !inScroller(e) }).slice(0, 4).map((e) => e.tagName + '.' + e.className)
  return { extra: document.documentElement.scrollWidth - W, wide }
})()`)
/** Click the element with a real mouse press at its middle. */
const click = async (finder) => {
  const at = await b.evaluate(`(() => { const e = ${finder}; if (!e) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; const hit = document.elementFromPoint(x, y); return { x, y, reachable: e === hit || e.contains(hit) } })()`)
  if (!at) return check(false, 'no element for ' + finder)
  check(at.reachable, 'covered by something else: ' + finder)
  for (const type of ['mousePressed', 'mouseReleased']) await b.send('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1 })
  await sleep(120)
}
const byText = (scope, text) => `[...document.querySelectorAll('${scope} button')].find((e) => e.textContent.trim().startsWith(${JSON.stringify(text)}))`
const chip = (w) => `document.querySelector('#next-word [data-word=${JSON.stringify(w)}]')`
const text = (sel) => b.evaluate(`document.querySelector('${sel}')?.textContent ?? null`)
const shot = async (sel, name) => {
  await b.evaluate('window.scrollTo(0, 0)')
  await sleep(150)
  const r = await b.evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height } })()`)
  const img = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...r, scale: 1 } })
  writeFileSync(join(out, name + '.png'), Buffer.from(img.data, 'base64'))
}

/** Text of the lesson's own widgets and prose must be the right size to tap and must not spill. */
const afterPlay = async (what, tag) => {
  const small = await b.evaluate(`[...document.querySelectorAll('.widget button:not(.map-pin)')].filter((e) => e.getBoundingClientRect().height < 38).map((e) => e.textContent)`)
  check(!small.length, `small tap targets ${what} ${tag}: ${small}`)
  const after = await overflow()
  check(after.extra <= 0 && !after.wide.length, `overflow after play ${what} ${tag}: ${after.wide}`)
  check(!errors.length, `console while playing ${what} ${tag}: ${errors.slice(0, 3)}`)
}
/** Map labels, as the browser actually draws them: none may cover another, leave the map, or be too small for its text. */
const labelTrouble = (id) => b.evaluate(`(() => {
  const svg = document.querySelector('#${id} .map-stage svg').getBoundingClientRect()
  const gs = [...document.querySelectorAll('#${id} .map-label')].map((g) => ({ t: g.textContent, r: g.querySelector('rect').getBoundingClientRect(), x: g.querySelector('text').getBoundingClientRect() }))
  const bad = []
  gs.forEach((a, i) => {
    if (a.x.left < a.r.left - 1 || a.x.right > a.r.right + 1) bad.push('text wider than box: ' + a.t)
    if (a.r.left < svg.left - 1 || a.r.right > svg.right + 1 || a.r.top < svg.top - 1 || a.r.bottom > svg.bottom + 1) bad.push('outside map: ' + a.t)
    for (const c of gs.slice(i + 1)) if (a.r.left < c.r.right - 0.5 && c.r.left < a.r.right - 0.5 && a.r.top < c.r.bottom - 0.5 && c.r.top < a.r.bottom - 0.5) bad.push(a.t + ' on ' + c.t)
  })
  return { n: gs.length, bad }
})()`)
const checkLabels = async (id, what) => {
  const r = await labelTrouble(id)
  check(r.n > 0 && !r.bad.length, `labels ${what}: ${r.n} ${r.bad.slice(0, 4)}`)
}
/** Choose from a React select the way a person's choice arrives: a change event. */
const choose = async (sel, value) => {
  await b.evaluate(`(() => { const e = document.querySelector('${sel}'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(e, ${JSON.stringify(String(value))}); e.dispatchEvent(new Event('change', { bubbles: true })) })()`)
  await sleep(60)
}
/** A real press (and optional drag) at shares of an element's width and height. */
const press = async (sel, fx, fy, to) => {
  const at = await b.evaluate(`(() => { const e = document.querySelector('${sel}'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
  const p = { x: at.x + at.w * fx, y: at.y + at.h * fy }
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 })
  let end = p
  if (to) {
    end = { x: at.x + at.w * to[0], y: at.y + at.h * to[1] }
    await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...end, button: 'left', buttons: 1 })
  }
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...end, button: 'left', clickCount: 1 })
  await sleep(150)
}
const peekAndDone = async (name, tag) => {
  await click(`document.querySelector('.peek summary')`)
  await shot('.peek', `${name}-peek-${tag}`)
  await click(`document.querySelector('.done-btn')`)
  check((await text('.done-btn'))?.includes('Marked as done'), `mark as done ${name} ${tag}`)
}

const playGuess = async (tag) => {
  errors = []
  await go(LESSON, '#beat-the-tally')
  check((await b.evaluate(`location.pathname`)).endsWith(LESSON), 'deep link ' + tag)
  await shot('#next-word', `nw-0-start-${tag}`)
  for (const w of ['I', 'will', 'bring']) await click(chip(w))
  check((await text('#next-word .bubble')) === 'I will bring', 'tapping words writes them ' + tag)
  await shot('#next-word', `nw-1-one-back-${tag}`)
  await click(byText('#next-word .backs', '3 words'))
  await shot('#next-word', `nw-2-three-back-${tag}`)
  await click(byText('#next-word', 'Show me where it gets stuck'))
  check((await text('[data-testid=seen-3]')) === 'never seen' && (await text('[data-testid=stuck]'))?.includes('run out'), 'runs out ' + tag)
  await shot('#next-word', `nw-3-runs-out-${tag}`)
  await click(byText('#next-word', 'Look back only'))
  check((await b.evaluate(`document.querySelectorAll('#next-word [data-word]').length`)) > 1, 'recovers ' + tag)
  await click(byText('#next-word', '1 other') + ' ?? document.querySelector("#next-word .rest button")')
  await shot('#next-word', `nw-4-all-words-${tag}`)
  await click(byText('#next-word', 'Start over'))
  await click(byText('#next-word .backs', '1 word'))
  await click(byText('#next-word', 'Let it finish'))
  check((await text('#next-word .copy-note')) !== null, 'finishes a sentence ' + tag)
  await shot('#next-word', `nw-5-finished-${tag}`)

  await shot('#coverage', `coverage-${tag}`)
  await shot('#beat-the-tally', `quiz-0-${tag}`)
  await click(byText('#beat-the-tally .options', 'well'))
  await click(byText('#beat-the-tally', 'Next sentence'))
  await click(byText('#beat-the-tally .options', 'water'))
  check((await text('[data-testid=you]')) === '1' && (await text('[data-testid=tally]')) === '1', 'score ' + tag)
  await shot('#beat-the-tally', `quiz-1-wrong-pick-${tag}`)
  for (const a of ['beach', 'warm', 'table', 'run', 'return', 'dinner']) {
    await click(byText('#beat-the-tally', 'Next sentence'))
    await click(byText('#beat-the-tally .options', a))
    if (a === 'table') await shot('#beat-the-tally', `quiz-2-clue-far-back-${tag}`)
  }
  await click(byText('#beat-the-tally', 'See the score'))
  check((await text('[data-testid=quiz-end]'))?.includes('You got 7 of 8'), 'end of quiz ' + tag)
  await shot('#beat-the-tally', `quiz-3-end-${tag}`)

  const small = await b.evaluate(`[...document.querySelectorAll('.widget button')].filter((e) => e.getBoundingClientRect().height < 38).map((e) => e.textContent)`)
  check(!small.length, `small tap targets ${tag}: ${small}`)
  const after = await overflow()
  check(after.extra <= 0 && !after.wide.length, `overflow after play ${tag}: ${after.wide}`)
  await click(`document.querySelector('.peek summary')`)
  await shot('.peek', `peek-${tag}`)
  await click(`document.querySelector('.done-btn')`)
  check((await text('.done-btn'))?.includes('Marked as done'), 'mark as done ' + tag)
  check(!errors.length, `console while playing ${tag}: ${errors.slice(0, 3)}`)
}

const playPieces = async (tag) => {
  errors = []
  await go('snowman/02-pieces-of-words', '#pieces-glue')
  await shot('#pieces-cutter', `l2-cut-0-${tag}`)
  const count = async () => Number(await text('[data-testid=piece-count]'))
  const first = await count()
  for (const [i, name] of ['A made-up word', 'A typo', 'A name', 'Old friends', 'Emoji', 'Greek', 'A longer word', 'Everyday words'].entries()) {
    await click(byText('#pieces-cutter .pc-examples', name))
    check((await count()) > 0, `cuts ${name} ${tag}`)
    if (['A made-up word', 'Greek'].includes(name)) await shot('#pieces-cutter', `l2-cut-${i + 1}-${tag}`)
  }
  await click(`document.querySelector('#pc-text')`)
  await b.evaluate(`document.querySelector('#pc-text').select()`)
  await b.send('Input.insertText', { text: 'supercalifragilistic cat ' + 'x'.repeat(60) })
  await sleep(150)
  check((await count()) > first, 'typing changes the cut ' + tag)
  await shot('#pieces-cutter', `l2-cut-typed-${tag}`)
  await click(byText('#pieces-cutter', 'What the model gets'))
  check(/^\d+(, \d+)+$/.test(await text('[data-testid=numbers]')), 'numbers view ' + tag)
  await shot('#pieces-cutter', `l2-cut-numbers-${tag}`)
  await click(byText('#pieces-cutter', 'What you see'))

  await shot('#pieces-glue', `l2-glue-0-${tag}`)
  /** every word's bricks must sit on one line */
  const wrapped = () => b.evaluate(`[...document.querySelectorAll('#pieces-glue .pg-bricks')].filter((w) => new Set([...w.children].map((c) => Math.round(c.getBoundingClientRect().top))).size > 1 || w.getBoundingClientRect().right > w.parentElement.getBoundingClientRect().right + 1).map((w) => w.textContent)`)
  check(!(await wrapped()).length, `words on one line at the start ${tag}: ${await wrapped()}`)
  const box = async () => Number(await text('[data-testid=box-size]'))
  const list = async () => Number(await text('[data-testid=list-length]'))
  const [box0, list0] = [await box(), await list()]
  await click(byText('#pieces-glue', 'Glue the most'))
  check((await box()) === box0 + 1 && (await list()) < list0, 'one gluing ' + tag)
  await shot('#pieces-glue', `l2-glue-1-${tag}`)
  await click(byText('#pieces-glue', 'Glue 5'))
  await shot('#pieces-glue', `l2-glue-6-${tag}`)
  for (let i = 0; i < 30 && !(await b.evaluate(`${byText('#pieces-glue', 'Glue 5')}.disabled`)); i++) await click(byText('#pieces-glue', 'Glue 5'))
  check((await text('#pieces-glue .pg-next'))?.includes('finished'), 'box finishes ' + tag)
  const unseen = await b.evaluate(`[...document.querySelectorAll('#pieces-glue .pg-unseen button')].map((e) => e.textContent)`)
  for (const w of unseen) {
    await click(byText('#pieces-glue .pg-unseen', w))
    check((await text('[data-testid=unseen]'))?.includes('piece'), `unseen ${w} ${tag}`)
    await shot('#pieces-glue', `l2-glue-end-${w}-${tag}`)
  }
  await click(byText('#pieces-glue', 'Start over'))
  check((await box()) === box0, 'start over ' + tag)
  await afterPlay('lesson 2', tag)
  await peekAndDone('l2', tag)
}

const playMap = async (tag) => {
  errors = []
  await go('snowman/03-a-map-of-meaning', '#map-place')
  await shot('#map-explore', `l3-map-0-${tag}`)
  await checkLabels('map-explore', 'start ' + tag)
  await click(byText('#map-explore', 'Try'))
  check((await text('[data-testid=map-status]'))?.includes('dog'), 'dog ' + tag)
  await shot('#map-explore', `l3-map-dog-${tag}`)
  await checkLabels('map-explore', 'dog ' + tag)
  await click(`document.querySelector('#map-explore .map-near button')`)
  check(!(await text('[data-testid=map-status] b'))?.includes('dog'), 'follow a neighbor ' + tag)
  const n = await b.evaluate(`document.querySelectorAll('#map-explore-pick option').length`)
  check(n > 250, 'picker lists every word ' + tag)
  let bad = []
  for (let i = 0; i < n - 1; i++) {
    await choose('#map-explore-pick', i)
    const r = await labelTrouble('map-explore')
    if (r.bad.length || r.n < 6) bad.push(`${i}:${r.n}:${r.bad[0] ?? ''}`)
  }
  check(!bad.length, `labels over every word ${tag}: ${bad.length} ${bad.slice(0, 5)}`)
  for (const w of ['walk', 'orange', 'hot', 'spoon']) {
    const v = await b.evaluate(`[...document.querySelectorAll('#map-explore-pick option')].find((o) => o.textContent === '${w}')?.value ?? null`)
    if (v === null) continue
    await choose('#map-explore-pick', v)
    await shot('#map-explore', `l3-map-${w}-${tag}`)
  }
  await click(byText('#map-explore', 'Clear'))
  await click(byText('#map-explore', 'Color by kind'))
  check((await text('[data-testid=map-surprise]'))?.includes('never told'), 'the surprise is said ' + tag)
  check((await b.evaluate(`document.querySelectorAll('#map-explore .map-label.kind').length`)) === 7, 'seven kinds named ' + tag)
  await checkLabels('map-explore', 'colored ' + tag)
  await shot('#map-explore', `l3-color-${tag}`)
  for (const kind of ['animals', 'things', 'actions', 'describing words']) {
    await click(`[...document.querySelectorAll('#map-explore .map-legend button')].find((e) => e.textContent === '${kind}')`)
    check((await b.evaluate(`document.querySelectorAll('#map-explore .map-stage .map-dot.faded').length`)) > 100, `spotlight ${kind} ${tag}`)
    await checkLabels('map-explore', `spotlight ${kind} ${tag}`)
    await shot('#map-explore', `l3-color-${kind.split(' ')[0]}-${tag}`)
  }
  await click(byText('#map-explore', 'Try'))
  await checkLabels('map-explore', 'colored dog ' + tag)
  await shot('#map-explore', `l3-color-dog-${tag}`)
  await click(byText('#map-explore', 'Clear'))
  await press('#map-explore .map-stage svg', 0.5, 0.5)
  await shot('#map-explore', `l3-map-tapped-${tag}`)

  await shot('#map-place', `l3-place-0-${tag}`)
  const spots = [[0.3, 0.3], [0.6, 0.6], [0.7, 0.25]]
  for (const [i, [fx, fy]] of spots.entries()) {
    check(await b.evaluate(`${byText('#map-place', 'Show its real')}.disabled`), `cannot look before guessing ${i} ${tag}`)
    await press('#map-place .map-stage svg', fx, fy)
    check(!(await b.evaluate(`${byText('#map-place', 'Show its real')}.disabled`)), `a tap places the pin ${i} ${tag}`)
    if (i === 0) {
      const before = await b.evaluate(`document.querySelector('.map-pin').style.left`)
      const r = await b.evaluate(`(() => { const p = document.querySelector('.map-pin'); p.scrollIntoView({ block: 'center', behavior: 'instant' }); const a = p.getBoundingClientRect(); return { x: a.x + a.width / 2, y: a.y + a.height / 2 } })()`)
      await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...r, button: 'left', clickCount: 1 })
      await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + 60, y: r.y + 30, button: 'left', buttons: 1 })
      await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x + 60, y: r.y + 30, button: 'left', clickCount: 1 })
      await sleep(150)
      const dragged = await b.evaluate(`document.querySelector('.map-pin').style.left`)
      check(dragged !== before, 'drag moves the pin ' + tag)
      await b.evaluate(`document.querySelector('.map-pin').focus()`)
      for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
      await sleep(150)
      check((await b.evaluate(`document.querySelector('.map-pin').style.left`)) !== dragged, 'arrow keys move the pin ' + tag)
    }
    await checkLabels('map-place', `placing ${i} ${tag}`)
    await shot('#map-place', `l3-place-${i}-pinned-${tag}`)
    await click(byText('#map-place', 'Show its real'))
    check(/neighborhood|close to some|somewhere else/.test(await text('[data-testid=verdict]')), `verdict ${i} ${tag}`)
    await checkLabels('map-place', `shown ${i} ${tag}`)
    await shot('#map-place', `l3-place-${i}-shown-${tag}`)
    await click(byText('#map-place', i < 2 ? 'Try the next' : 'Start again'))
  }
  check((await text('[data-testid=place-status]'))?.includes('Word 1 of 3'), 'starts again ' + tag)
  await afterPlay('lesson 3', tag)
  await peekAndDone('l3', tag)
}

const playNotes = async (tag) => {
  errors = []
  await go('snowman/04-losing-the-thread', '#note-long')
  for (const id of ['note-short', 'note-long']) {
    await shot(`#${id}`, `l4-${id}-0-${tag}`)
    const word = () => text(`[data-testid=${id}-word]`)
    const size = id === 'note-short' ? 5 : 8
    const taps = id === 'note-short' ? 15 : 18
    check((await text(`#${id} .ng-count`))?.startsWith(`Word 1 of ${taps} to decide`), `${taps} words to decide ${id} ${tag}`)
    // keep until the note is full, then one more asks for room
    for (let i = 0; i < size; i++) await click(byText(`#${id}`, 'Keep it'))
    const waiting = await word()
    await click(byText(`#${id}`, 'Keep it'))
    check((await word()) === waiting && (await text(`#${id} .ng-hint`))?.startsWith('No room'), `full note asks for room ${id} ${tag}`)
    await shot(`#${id}`, `l4-${id}-1-full-${tag}`)
    await click(`document.querySelector('#${id} .ng-note button')`)
    check((await word()) !== waiting, `swapping writes the waiting word ${id} ${tag}`)
    for (let i = 0; i < 60 && (await word()) !== null; i++) await click(byText(`#${id}`, 'Let it go'))
    check(!!(await text(`[data-testid=${id}-results]`))?.includes('Your note holds the answer to'), `results ${id} ${tag}`)
    await shot(`#${id}`, `l4-${id}-2-results-${tag}`)
    await click(`document.querySelector('#${id} .ng-story summary')`)
    await click(byText(`#${id}`, 'Start over'))
    check((await word()) !== null, `start over ${id} ${tag}`)
  }
  await shot('#blur-note', `l4-blur-0-${tag}`)
  await click(byText('#blur-note', 'Next word'))
  check((await text('[data-testid=blur-first]')) === '19%' && (await text('[data-testid=blur-blank]')) === '56%', 'one more word ' + tag)
  await click(byText('#blur-note', 'Read to the end'))
  check((await text('[data-testid=blur-first]')) === 'under 1%' && (await text('[data-testid=blur-blank]')) === '1%', 'first word fades ' + tag)
  for (const name of ['A quarter', 'A little', 'Half']) {
    await click(byText('#blur-note', name))
    await shot('#blur-note', `l4-blur-${name.split(' ').pop()}-${tag}`)
  }
  await click(byText('#blur-note', 'Back to the start'))
  const gap = await b.evaluate(`(() => { const [a, c] = document.querySelectorAll('#blur-note .btnrow'); return c.getBoundingClientRect().top - a.getBoundingClientRect().bottom })()`)
  check(gap >= 8, `room between the button rows ${tag}: ${gap}`)
  await afterPlay('lesson 4', tag)
  await peekAndDone('l4', tag)
}

const playLook = async (tag) => {
  errors = []
  await go('snowman/05-which-words-matter', '#bank-mix')
  const word = (i) => `document.querySelectorAll('#look-back .lb-word')[${i}]`
  const sum = () => b.evaluate(`[...document.querySelectorAll('#look-back .lb-share')].reduce((a, e) => a + (parseInt(e.textContent) || 0), 0)`)
  await shot('#look-back', `l5-look-0-${tag}`)
  await click(word(8))
  check((await sum()) === 0 && (await text('[data-testid=look-guess]')) === null, 'no shares before a guess ' + tag)
  await click(word(10))
  check((await text('[data-testid=look-guess]'))?.includes('comes after'), 'a later word as the guess ' + tag)
  await click(byText('#look-back', 'Guess again'))
  check((await sum()) === 0, 'guess again hides the shares ' + tag)
  await click(word(2))
  check((await text('[data-testid=look-guess]'))?.startsWith('You picked “dog”, and so did we'), 'the guess is answered ' + tag)
  for (const [i, name] of [[8, 'he'], [0, 'first'], [10, 'last']]) {
    await click(word(i))
    check((await sum()) === 100, `shares add to 100 at ${name} ${tag}: ${await sum()}`)
    await shot('#look-back', `l5-look-${name}-${tag}`)
  }
  await shot('#bank-mix', `l5-bank-0-${tag}`)
  const near = () => b.evaluate(`[...document.querySelectorAll('#bank-mix .bank-near li')].map((e) => e.textContent).join(' ')`)
  const bar = (w) => b.evaluate(`parseFloat(document.querySelector('[data-testid=bank-${w}]').style.width)`)
  const plain = await near()
  check(plain.startsWith('banking') && (await bar('money')) > (await bar('river')), `plain bank is on the money side ${tag}: ${plain}`)
  const gap = await b.evaluate(`document.querySelector('.bank-sentence').getBoundingClientRect().top - document.querySelector('#bank-mix .btnrow').getBoundingClientRect().bottom`)
  check(gap >= 8, `room between the buttons and the sentence ${tag}: ${gap}`)
  for (const [name, want] of [['River, then bank', 'tributary'], ['Money, then bank', 'funds cash'], ['Bank, then river', plain]]) {
    await click(byText('#bank-mix', name))
    await click(`document.querySelector('#bank-share')`)
    for (const type of ['keyDown', 'keyUp']) await b.send('Input.dispatchKeyEvent', { type, key: 'End', code: 'End', windowsVirtualKeyCode: 35 })
    await sleep(400)
    check((await text('[data-testid=bank-share]')) === '80%', `slider ${name} ${tag}`)
    check((await near()).startsWith(want), `nearest words ${name} ${tag}: ${await near()}`)
    await shot('#bank-mix', `l5-bank-${name.split(',')[0]}-${tag}`)
  }
  for (const [n, want] of [[10, '55'], [20, '210'], [40, '820']]) {
    await click(byText('#look-pairs', `${n} words`))
    check((await text('[data-testid=pairs-count]')) === want && (await b.evaluate(`document.querySelectorAll('#look-pairs rect').length`)) === Number(want), `pairs ${n} ${tag}`)
    await shot('#look-pairs', `l5-pairs-${n}-${tag}`)
  }
  await afterPlay('lesson 5', tag)
  await peekAndDone('l5', tag)
}

for (const theme of ['light', 'dark']) {
  const { identifier } = await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('llms-theme', '${theme}') } catch {}` })
  for (const width of [1400, 400]) {
    const tag = `${theme}-${width}`
    await b.send('Emulation.setDeviceMetricsOverride', { width, height: 850, deviceScaleFactor: 1, mobile: width < 500 })
    for (const route of ROUTES.filter((r) => PARTS.includes(partOf(r)))) {
      errors = []
      await go(route, READY[route] ?? 'h1')
      const o = await overflow()
      check(o.extra <= 0 && !o.wide.length, `overflow ${route} ${tag}: ${o.extra}px ${o.wide}`)
      check((await b.evaluate(`document.documentElement.dataset.theme`)) === theme, `theme ${route} ${tag}`)
      check((await b.evaluate(`document.querySelectorAll('.katex-error').length`)) === 0, `katex ${route} ${tag}`)
      check((await b.evaluate(`!!document.querySelector('.track-switch')`)) === false, `switch is hidden ${route} ${tag}`)
      if (ML_LINKS[route]) {
        // the reminder's links leave this course for the machine learning one, beside it on the same site
        const links = await b.evaluate(`[...document.querySelectorAll('.reminder a')].map((a) => new URL(a.href).pathname).filter((p) => p.includes('ml-dl'))`)
        check(links.join() === `/education/ml-dl/snowman/${ML_LINKS[route]}`, `ML link ${route} ${tag}: ${links}`)
        await shot('.reminder', `reminder-${route.slice(8, 10)}-${tag}`)
      }
      await screenshot(b, join(out, `page-${(route || 'root').replace(/\W+/g, '_')}-${tag}.png`))
      check(!errors.length, `console ${route} ${tag}: ${errors.slice(0, 3)}`)
    }

    if (PARTS.includes('1')) await playGuess(tag)
    for (const [part, play] of [['2', playPieces], ['3', playMap], ['4', playNotes], ['5', playLook]]) if (PARTS.includes(part)) await play(tag)
    await go(LESSON, '#beat-the-tally')
    if (width < 500) {
      await click(`document.querySelector('.topbar .icon-btn')`)
      await sleep(400)
      const img = await b.send('Page.captureScreenshot', { format: 'png' })
      writeFileSync(join(out, `drawer-${tag}.png`), Buffer.from(img.data, 'base64'))
    }
    check(!errors.length, `console while playing ${tag}: ${errors.slice(0, 3)}`)
    await b.evaluate('localStorage.clear()')
  }
  await b.send('Page.removeScriptToEvaluateOnNewDocument', { identifier })
}
check(!outside.size, 'outside requests: ' + [...outside])
b.close()
console.log(`${checks - fail} / ${checks} checks passed`)
process.exit(fail ? 1 : 0)
