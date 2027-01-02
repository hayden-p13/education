// Plays the lesson 18 "place an object" preview with mouse, touch and keyboard, in both themes at 1400px and 400px.
// usage: node place-in-room.mjs <baseUrl> <outDir>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [base, out] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const b = await launch(out)
await b.send('Network.enable')
const origin = new URL(base).origin
const problems = []
b.on((m) => {
  if (m.method === 'Network.requestWillBeSent') {
    const url = m.params.request.url
    if (!url.startsWith(origin + '/') && !/^(data|blob|about):/.test(url)) problems.push('external: ' + url)
  }
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(m.params.type)) problems.push('console: ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') problems.push('exception: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text))
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') problems.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url ?? ''))
})

let count = 0
let where = ''
const failed = []
const heights = []
const check = (name, ok, got) => {
  count++
  if (!ok) failed.push(`${where} ${name}${got === undefined ? '' : ` (got ${JSON.stringify(got)})`}`)
}
const js = (e) => b.evaluate(e)
const W = '.placeroom'
const q = (sel) => js(`(() => { const e = document.querySelector('${W} ${sel}'); return e ? e.textContent : null })()`)
const attr = (sel, a) => js(`document.querySelector('${W} ${sel}')?.getAttribute('${a}') ?? null`)
const step = () => js(`Number(document.querySelector('${W}').dataset.step)`)
const passes = () => js(`Object.fromEntries([...document.querySelectorAll('${W} [data-check]')].map((e) => [e.dataset.check, e.dataset.pass === 'true']))`)
const fails = async () => Object.entries(await passes()).filter(([, v]) => !v).map(([k]) => k).join()
const overflow = () => js('document.documentElement.scrollWidth - window.innerWidth')

// Centre of an element found by CSS selector or by button text, scrolled into view.
const centre = async (target, dy = 0.5) => {
  const find = target.startsWith('text=')
    ? `[...document.querySelectorAll('${W} button, ${W} label')].find((e) => e.textContent.trim().startsWith(${JSON.stringify(target.slice(5))}))`
    : `document.querySelector('${W} ${target}')`
  const p = await js(`(() => { const e = ${find}; if (!e) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height * ${dy}] })()`)
  if (!p) throw new Error(`${where} no element ${target}`)
  await sleep(30)
  return p
}
let mode = 'mouse'
const mouse = (type, x, y, extra = {}) => b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', ...extra })
const touch = (type, pts) => b.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) })
const key = async (k, mods = 0) => {
  const codes = { Enter: 13, ' ': 32, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Tab: 9 }
  const base = { key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: codes[k], modifiers: mods }
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, text: k === 'Enter' ? '\r' : k === ' ' ? ' ' : undefined })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base })
}
/** Press a control the way the current mode would. */
const press = async (target) => {
  if (mode === 'keys') {
    const sel = target.startsWith('text=')
      ? `[...document.querySelectorAll('${W} button, ${W} label')].find((e) => e.textContent.trim().startsWith(${JSON.stringify(target.slice(5))}))`
      : `document.querySelector('${W} ${target}')`
    const isBox = await js(`(() => { let e = ${sel}; if (e.tagName === 'LABEL') e = e.control; e.focus(); return document.activeElement === e ? (e.type === 'checkbox' ? 'box' : 'btn') : null })()`)
    check(`focus reaches ${target}`, isBox !== null)
    await key(isBox === 'box' ? ' ' : 'Enter')
  } else {
    const [x, y] = await centre(target)
    if (mode === 'touch') {
      await touch('touchStart', [[x, y]])
      await touch('touchEnd', [])
    } else {
      await mouse('mousePressed', x, y, { clickCount: 1 })
      await mouse('mouseReleased', x, y, { clickCount: 1 })
    }
  }
  await sleep(60)
}
let scrolled = 0
const drag = async (x, y, dx, dy, n = 8) => {
  const before = await js('scrollY')
  if (mode === 'touch') await touch('touchStart', [[x, y]])
  else await mouse('mousePressed', x, y, { clickCount: 1 })
  for (let i = 1; i <= n; i++) {
    const p = [x + (dx * i) / n, y + (dy * i) / n]
    if (mode === 'touch') await touch('touchMove', [p])
    else await mouse('mouseMoved', ...p, { buttons: 1 })
    await sleep(16)
  }
  if (mode === 'touch') await touch('touchEnd', [])
  else await mouse('mouseReleased', x + dx, y + dy, { clickCount: 1 })
  await sleep(120)
  scrolled = Math.abs((await js('scrollY')) - before)
}
const handle = async (id) => ({ x: Number(await attr(`[data-handle="${id}"]`, 'data-x')), z: Number(await attr(`[data-handle="${id}"]`, 'data-z')) })
/** Move a plan item to (x, z) metres: drag with mouse or touch, arrow keys otherwise. */
const moveTo = async (id, x, z) => {
  const at = await handle(id)
  if (mode === 'keys') {
    await js(`document.querySelector('${W} [data-handle="${id}"]').focus()`)
    const go = async (delta, neg, pos) => {
      for (let i = 0; i < Math.round(Math.abs(delta) / 0.05); i++) await key(delta < 0 ? neg : pos)
    }
    await go(x - at.x, 'ArrowLeft', 'ArrowRight')
    await go(z - at.z, 'ArrowUp', 'ArrowDown')
    await sleep(80)
    return
  }
  const from = await centre(`[data-handle="${id}"]`)
  const pxPerM = await js(`document.querySelector('${W} .plan').getBoundingClientRect().width / 4.92`)
  await drag(from[0], from[1], (x - at.x) * pxPerM, (z - at.z) * pxPerM)
}
const setRange = (label, value) => js(`(() => { const l = [...document.querySelectorAll('${W} label')].find((e) => e.textContent.startsWith(${JSON.stringify(label)})); const i = l.control; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '${value}'); i.dispatchEvent(new Event('input', { bubbles: true })) })()`)
const shot = async (name, sel = W) => {
  // keep the sticky header and the skip link out of the picture
  await js(`document.getElementById('shot-css') || document.head.insertAdjacentHTML('beforeend', '<style id="shot-css">header, .skip-link, a[href="#main"] { visibility: hidden !important }</style>')`)
  const r = await js(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height } })()`)
  const png = await b.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { ...r, scale: 1 } })
  writeFileSync(join(out, name + '.png'), Buffer.from(png.data, 'base64'))
}
/** Text in the widget's drawings that sticks out of its svg. */
const clipped = () => js(`[...document.querySelectorAll('${W} svg text')].filter((t) => { const r = t.getBoundingClientRect(), s = t.ownerSVGElement.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1 }).map((t) => t.textContent).join()`)
/** Labels that overlap each other, cross a marked line, cover the monitor or lamp, or sit on the sofa slice's dashed box. */
const overlaps = () => js(`(() => {
  const bad = []
  const over = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5
  for (const svg of document.querySelectorAll('${W} svg')) {
    // the text's own box, a little smaller than the font's line box
    const texts = [...svg.querySelectorAll('text')].map((t) => { const r = t.getBoundingClientRect(); return { name: t.textContent, left: r.left, right: r.right, top: r.top + r.height * 0.12, bottom: r.bottom - r.height * 0.12 } })
    texts.forEach((a, i) => texts.slice(i + 1).forEach((b) => { if (over(a, b)) bad.push(a.name + ' / ' + b.name) }))
    const segs = []
    const screen = (el, x, y) => { const p = new DOMPoint(x, y).matrixTransform(el.getScreenCTM()); return [p.x, p.y] }
    const ring = (el, pts, closed) => pts.forEach((p, i) => { if (i + 1 < pts.length || closed) segs.push([p, pts[(i + 1) % pts.length]]) })
    for (const el of svg.querySelectorAll('[data-clear]')) {
      if (el.tagName === 'line') segs.push([screen(el, el.x1.baseVal.value, el.y1.baseVal.value), screen(el, el.x2.baseVal.value, el.y2.baseVal.value)])
      else ring(el, [...el.points].map((p) => screen(el, p.x, p.y)), el.tagName === 'polygon')
    }
    for (const box of svg.querySelectorAll('[data-box]')) { const [a, b, c, d] = box.dataset.box.split(' ').map(Number); ring(box, [[a, b], [c, b], [c, d], [a, d]].map((p) => screen(box, ...p)), true) }
    for (const t of texts) {
      for (const [p, q] of segs) {
        for (let k = 0; k <= 400; k++) {
          const x = p[0] + ((q[0] - p[0]) * k) / 400, y = p[1] + ((q[1] - p[1]) * k) / 400
          if (x > t.left + 0.5 && x < t.right - 0.5 && y > t.top + 0.5 && y < t.bottom - 0.5) { bad.push(t.name + ' on a line'); break }
        }
      }
      for (const el of svg.querySelectorAll('[data-of="monitor"], [data-of="lamp"], [data-item="monitor"], [data-item="lamp"]'))
        if ((el.tagName === 'g' ? [...el.children] : [el]).some((c) => over(t, c.getBoundingClientRect()))) bad.push(t.name + ' on the ' + (el.dataset.of ?? el.dataset.item))
    }
  }
  return [...new Set(bad)].join('; ')
})()`)
/** Every label that should be there is there, and none collides. */
const tidy = async (what) => {
  const o = await overlaps()
  check(`${what}: no overlapping labels`, o === '', o)
  const missing = await js(`(() => {
    const root = document.querySelector('${W}'), a = root.querySelector('.room3d'), p = root.querySelector('.plan svg')
    const want = ['bed', 'desk', 'sofa', ...(p.querySelector('[data-item="new"]') ? ['new'] : [])]
    const miss = [a, p].flatMap((s, i) => want.filter((id) => !s.querySelector('[data-label="' + id + '"]')).map((id) => (i ? 'plan ' : 'angled ') + id))
    for (const d of a.querySelectorAll('[data-drop]')) if (!a.querySelector('[data-label="air' + d.dataset.drop + '"]')) miss.push('air ' + d.dataset.drop)
    if (a.querySelector('[data-through]') && !a.querySelector('[data-label="through"]')) miss.push('through')
    for (const g of root.querySelectorAll('[data-gap]')) if (!g.closest('svg').querySelector('[data-label="air' + g.dataset.gap + '"]')) miss.push('slice ' + g.dataset.gap)
    return [...new Set(miss)].join()
  })()`)
  check(`${what}: no label missing`, missing === '', missing)
}
/** On a phone the request, the angled view, the step buttons and the step text fit one screen together. */
const oneScreen = async (what, last = '.panel') => {
  const h = await js(`(() => { const a = document.querySelector('${W} .requests').getBoundingClientRect(), b = document.querySelector('${W} ${last}').getBoundingClientRect(); return Math.round(b.bottom - a.top) })()`)
  heights.push(h)
  check(`${what}: fits a phone screen (800 less the 56 header)`, h <= 744, h)
}
const stepTo = async (n) => {
  while ((await step()) < n) await press('text=Step →')
}

for (const theme of ['light', 'dark']) {
  for (const width of [1400, 400]) {
    for (mode of width === 1400 ? ['mouse', 'keys', 'touch'] : ['touch', 'mouse', 'keys']) {
      where = `[${theme} ${width} ${mode}]`
      const phone = width === 400
      await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 780 : 900, deviceScaleFactor: 1, mobile: phone })
      await b.send('Emulation.setTouchEmulationEnabled', { enabled: mode === 'touch' })
      await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: mode === 'keys' ? 'reduce' : 'no-preference' }] })
      await b.send('Page.navigate', { url: base + '/course/18-placing-an-object' })
      await sleep(700)
      await js(`localStorage.clear(); for (const k of Object.keys(localStorage)) {}; document.documentElement.dataset.theme = '${theme}'`)
      const full = mode === (phone ? 'touch' : 'mouse')
      const tag = `${theme}-${width}`

      check('labelled as preview', (await q('h4'))?.startsWith('Flagship preview'))
      check('says there is no live model', (await q('.scripted'))?.includes('No live model or API'))
      await sleep(1800)
      check('does not play by itself', (await step()) === 0, await step())
      check('no overflow at start', (await overflow()) <= 0, await overflow())
      if (full) await shot(`${tag}-0-start`)

      // Labels and layout at every step of every request.
      if (full) {
        for (const id of ['rug', 'shelf', 'throw']) {
          await press(`[data-req="${id}"]`)
          for (let n = 0; n < 5; n++) {
            await tidy(`${id} step ${n + 1}`)
            if (phone) await oneScreen(`${id} step ${n + 1}`, id === 'throw' && n === 4 ? '.gapcut svg' : '.panel')
            await shot(`${tag}-s-${id}-${n + 1}`)
            if (n < 4) await press('text=Step →')
          }
        }
        await press('[data-req="rug"]')
      }

      // Carpet: the whole chain, keep, undo.
      await press('text=Step →')
      check('action has a relation, no numbers', (await q('.json')).includes('"relation": "under"') && !(await q('.json')).includes('"x"'))
      await press('text=Step →')
      check('computed size shown', (await q('.why')).includes('2.20 m × 1.60 m'))
      check('computed centre shown', (await q('.why')).includes('2.10 m: middle of the bed') && (await q('.why')).includes('0: height, on the floor'))
      await press('text=← Back')
      check('back goes back', (await step()) === 1)
      await stepTo(3)
      check('carpet passes all four', Object.keys(await passes()).length === 4 && (await fails()) === '', await passes())
      if (full) await shot(`${tag}-1-carpet-checks`)
      await stepTo(4)
      check('carpet accepted', (await attr('[data-result]', 'data-result')) === 'accepted')
      await press('text=Keep it')
      check('log has carpet', (await q('[data-log]')).includes('carpet'))
      await press('text=Undo last addition')
      check('undo empties the log', (await q('[data-log]')).includes('nothing') && (await step()) === 0)

      // Play runs to the end and stops.
      if (full) {
        await press('text=Play')
        await sleep(7500)
        check('play reaches the result and stops', (await step()) === 4 && (await q('.anim-ctl .btn')) === 'Play', await step())
        await press('text=1. Request')
      }

      // Shelf, and its drag off the desk.
      await press('[data-req="shelf"]')
      await stepTo(3)
      check('shelf passes', (await fails()) === '', await passes())
      const s = await handle('shelf')
      check('shelf at back of desk', s.x === 4.09 && s.z === 1.75, s)
      if (full) await shot(`${tag}-2-shelf-checks`)
      await moveTo('shelf', 3.24, 1.75)
      check('shelf moved', Math.abs((await handle('shelf')).x - 3.24) < 0.06, await handle('shelf'))
      check('off the desk: unsupported', (await passes()).supported === false, await passes())
      if (mode === 'touch') check('dragging the shelf did not scroll the page', scrolled < 2, scrolled)
      await press('text=Undo drags')
      check('undo drags restores', (await fails()) === '' && (await handle('shelf')).x === 4.09, await passes())
      await press('text=Rotate shelf 15°')
      check('turned at the back edge: sticks out', (await passes()).fits === false, await passes())
      await press('text=Undo drags')

      // Sofa dragged into the walkway and into the bed.
      await moveTo('sofa', 0.81, 2.4)
      check('subject is the sofa', (await q('[data-subject]')) === 'sofa')
      check('only the walkway fails', (await fails()) === 'walkway' && (await js(`!!document.querySelector('${W} [data-noway="bed"]')`)), await passes())
      await tidy('sofa in the walkway')
      if (full) await shot(`${tag}-3-sofa-blocks`)
      await moveTo('sofa', 1.51, 1.1)
      check('sofa in the bed collides', (await passes()).collides === false, await passes())
      await press('text=Undo drags')
      check('sofa back home', (await handle('sofa')).x === 0.36 && (await fails()) === '', await handle('sofa'))

      // Scale slider.
      await press('[data-req="rug"]')
      await setRange("System's room scale", 0.8)
      await sleep(80)
      check('wrong scale jumps to the numbers', (await step()) === 2)
      check('carpet too big', (await q('.why')).includes('2.75 m × 2.00 m'), await q('.why'))
      await stepTo(4)
      await tidy('wrong scale')
      check('wrong size slips past the checks, and says so', (await q('[data-result]')).includes('wrong by 25%'))
      if (full) await shot(`${tag}-4-scale`)
      await setRange("System's room scale", 0.5)
      await stepTo(4)
      check('at half scale the checks reject it', (await attr('[data-result]', 'data-result')) === 'rejected')
      await setRange("System's room scale", 1)

      // Guessing.
      await press('text=Let the chatbot guess')
      check('guesses labelled hand-written', (await q('.warnline')).includes('hand-written examples'))
      const guesses = [
        ['rug', ['supported,collides', 'fits']],
        ['shelf', ['collides', 'fits']],
        ['throw', ['supported,collides', 'fits']],
      ]
      for (const [i, [text, want]] of guesses.entries()) {
        await press(`[data-req="${text}"]`)
        await stepTo(1)
        check(`${text}: guess has numbers, y is up`, (await q('.json')).includes('"x"') && (await q('.json')).includes('y is up'))
        for (let g = 0; g < 2; g++) {
          await stepTo(3)
          await tidy(`${text} guess ${g + 1}`)
          if (phone) await oneScreen(`${text} guess ${g + 1}`)
          check(`${text} guess ${g + 1} fails ${want[g]}`, (await fails()) === want[g], await fails())
          check(`${text} guess ${g + 1}: no clipped labels`, (await clipped()) === '', await clipped())
          if (full) await shot(`${tag}-5-guess-${i}-${g}`)
          if (i === 0 && g === 0) check('floating carpet shows its air gap', (await attr('[data-drop]', 'data-drop')) === '15')
          if (i === 0 && g === 1) check('carpet past the wall is marked', (await attr('[data-through]', 'data-through')) === '35')
          await stepTo(4)
          check(`${text} guess ${g + 1} rejected`, (await attr('[data-result]', 'data-result')) === 'rejected')
          check('rejected cannot be kept', await js(`![...document.querySelectorAll('${W} button')].some((e) => e.textContent === 'Keep it' && !e.disabled)`))
          await press('text=Another guess')
          await press('text=3. Numbers')
        }
      }
      await press('text=Let the chatbot guess')

      // Blanket: passes, still wrong.
      await press('[data-req="throw"]')
      await stepTo(3)
      check('blanket passes all checks', (await fails()) === '', await passes())
      await stepTo(4)
      check('says it is still wrong', (await q('[data-result]')).includes('still wrong'))
      const gaps = await js(`[...document.querySelectorAll('${W} [data-gap]')].map((e) => e.dataset.gap).join()`)
      check('gap of 38 and 18 cm drawn', gaps === '18,38', gaps)
      const drops = await js(`[...new Set([...document.querySelectorAll('${W} [data-drop]')].map((e) => e.dataset.drop))].sort().join()`)
      check('gap also shown in the angled view', drops === '18,38', drops)
      check('blanket: no clipped labels', (await clipped()) === '', await clipped())
      await press('text=Keep it')
      check('blanket kept', (await q('[data-log]')).includes('blanket'))
      if (full) await shot(`${tag}-6-blanket`)
      await press('text=Undo last addition')

      // Turning the view.
      const turn0 = Number(await attr('.room3d', 'data-turn'))
      if (mode === 'keys') {
        await js(`[...document.querySelectorAll('${W} label')].find((e) => e.textContent.startsWith('Turn')).control.focus()`)
        for (let i = 0; i < 10; i++) await key('ArrowRight')
      } else {
        const [x, y] = await centre('.room3d', 0.4)
        await drag(x, y, -60, 0)
      }
      const turn1 = Number(await attr('.room3d', 'data-turn'))
      check('view turns', turn1 > turn0, [turn0, turn1])
      for (const deg of [-70, 70]) {
        await setRange('Turn the view', deg)
        await sleep(80)
        await tidy(`turned to ${deg}`)
        if (full) await shot(`${tag}-7-turn${deg}`, `${W} .room3d`)
      }
      await setRange('Turn the view', 34)

      if (mode === 'touch') {
        // A vertical swipe over either drawing (off the drag handles) still scrolls the page.
        for (const [sel, dy] of [['.room3d', 0.5], ['.plan', 0.12]]) {
          const [x, y] = await centre(sel, dy)
          const before = await js('scrollY')
          await b.send('Input.synthesizeScrollGesture', { x, y, yDistance: -200, gestureSourceType: 'touch', speed: 1200 })
          // wait for the scroll to come to rest: a fixed pause can read it half way on a busy machine
          let after = before
          for (let i = 0, last; i < 20; i++, last = after) {
            await sleep(150)
            after = await js('scrollY')
            if (i > 2 && after === last) break
          }
          check(`swipe on ${sel} scrolls the page`, after - before > 60, after - before)
        }
      }
      check('no overflow at end', (await overflow()) <= 0, await overflow())
    }
  }
}
b.close()
check('no console errors or external requests', problems.length === 0, problems.slice(0, 5))
console.log(`${count - failed.length}/${count} checks passed; tallest phone stack ${Math.max(...heights)}px`)
for (const f of failed) console.log('FAIL', f)
process.exitCode = failed.length ? 1 : 0 // let close() remove the Chrome profile
