// Plays lesson 02 with real mouse, touch and key events, and checks the header switch. Saves a screenshot per step.
// usage: node snowman.mjs <baseUrl> <outDir> [chromeDebugPort]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [baseArg, out, port = '9348'] = process.argv.slice(2)
const base = baseArg.replace(/\/+$/, '')
mkdirSync(out, { recursive: true })
const b = await launch(out, Number(port))
const errors = []
b.on((m) => {
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url ?? ''))
})
let fail = 0
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`) }
const q = JSON.stringify
const text = (sel) => b.evaluate(`document.querySelector(${q(sel)})?.textContent ?? null`)
const response = () => text('[data-testid="response"]')
const rect = (sel) => b.evaluate(`(() => { const r = document.querySelector(${q(sel)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
const into = async (sel, block = 'start') => { await b.evaluate(`(() => { document.querySelector(${q(sel)}).scrollIntoView({ block: ${q(block)}, behavior: 'instant' }); if (${q(block)} === 'start') window.scrollBy(0, -66) })()`); await sleep(250) }
const shot = async (name) => { const r = await b.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, name + '.png'), Buffer.from(r.data, 'base64')) }
const press = (label) => b.evaluate(`(() => { const el = [...document.querySelectorAll('main button, header a, main a')].find((e) => e.textContent.trim().startsWith(${q(label)}) || e.textContent.trim().endsWith(${q(label)})); el?.click(); return !!el })()`)
const go = async (path) => {
  await b.send('Page.navigate', { url: base + path })
  for (let i = 0; i < 80; i++) { await sleep(150); if (await b.evaluate(`document.readyState === 'complete' && !!document.querySelector('h1') && !document.querySelector('.loading')`)) break }
  await sleep(500)
}
/** The point on the photo at square (x, y) of the 56 by 40 grid. */
const square = async (x, y) => { const r = await rect('.pad svg'); return { x: r.x + ((x + 0.5) / 56) * r.w, y: r.y + ((y + 0.5) / 40) * r.h } }

for (const [theme, width] of [['light', 1400], ['dark', 1400], ['light', 400], ['dark', 400]].filter(([t, w]) => !process.env.ONLY || process.env.ONLY === `${t}_${w}`)) {
  const tag = `${theme}_${width}`
  const phone = width < 500
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
  await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone })
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: phone })
  await go('/snowman/02-spotting-edges')
  await shot(`${tag}-0-top`)
  await into('#slide-stencil')
  check((await response()) === '0', `${tag} starts on bare table with response 0`)

  await into('.stencil-lab')
  check(await b.evaluate(`(document.querySelector('.loupe').offsetWidth > 0) === ${phone}`), `${tag} the enlarged view shows on narrow screens only`)
  // Drag from bare table to the edge of the shadow, with the mouse or a finger.
  const from = await square(17, 2), to = await square(40, 12)
  const y0 = await b.evaluate('window.scrollY')
  if (phone) {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
    for (let i = 1; i <= 8; i++) await b.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: from.x + ((to.x - from.x) * i) / 8, y: from.y + ((to.y - from.y) * i) / 8 }] })
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...from, button: 'left', buttons: 1, clickCount: 1 })
    for (let i = 1; i <= 8; i++) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from.x + ((to.x - from.x) * i) / 8, y: from.y + ((to.y - from.y) * i) / 8, button: 'left', buttons: 1 })
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...to, button: 'left', clickCount: 1 })
  }
  await sleep(200)
  check((await response()) === '−75', `${tag} ${phone ? 'touch' : 'mouse'} drag to the shadow's edge gives −75 (got ${await response()})`)
  check(Math.abs((await b.evaluate('window.scrollY')) - y0) < 2, `${tag} dragging on the photo does not scroll the page`)
  await shot(`${tag}-1-dragged`)

  // Keyboard: focus the photo and walk left.
  await b.evaluate(`document.querySelector('.pad').focus()`)
  for (let i = 0; i < 2; i++) {
    await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 })
    await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 })
  }
  await sleep(150)
  check((await response()) === '0', `${tag} arrow keys move the stencil off the edge (got ${await response()})`)
  await press('Edge of the plate'); await sleep(150)
  check((await response()) === '60', `${tag} jump to the plate gives 60`)

  await into('.guess', 'center')
  await press('The plate’s edge'); await sleep(150)
  check((await text('.guess-a')).includes('The shadow wins'), `${tag} the guess is answered`)
  await shot(`${tag}-2-guessed`)
  await press('Try it on every spot'); await sleep(1100)
  await into('.everywhere', 'center')
  await shot(`${tag}-3-sweeping`)
  for (let i = 0; i < 40; i++) { await sleep(200); if (await b.evaluate(`document.querySelector('.everywhere .run').disabled`)) break }
  await sleep(300)
  check(await b.evaluate(`document.querySelector('.everywhere .run').disabled`), `${tag} the sweep finishes and stays finished`)
  await shot(`${tag}-4-swept`)

  await into('#grain-lab')
  await shot(`${tag}-5-grain-clean`)
  const setGrain = (v) => b.evaluate(`(() => { const i = document.querySelector('#grain-lab input[type=range]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '${v}'); i.dispatchEvent(new Event('input', { bubbles: true })) })()`)
  const num = async (id) => Number(await text(`[data-testid="${id}"]`))
  await setGrain(8); await sleep(200)
  const grainy = await num('s-bare')
  check(grainy > 35, `${tag} grain wakes up bare table (${grainy})`)
  await shot(`${tag}-6-grain`)
  await press('A little'); await sleep(200)
  check((await num('s-bare')) < grainy / 2 && (await num('s-shadow')) > (await num('s-plate')), `${tag} smoothing calms the grain and keeps the shadow`)
  await shot(`${tag}-7-smoothed`)
  await press('A lot'); await sleep(200)
  await shot(`${tag}-8-smoothed-a-lot`)
  check(await press('Top against bottom'), `${tag} the top-and-bottom stencil can be picked`); await setGrain(0); await press('Not at all'); await sleep(200)
  check((await num('s-shadow')) < 30, `${tag} the top-and-bottom stencil hardly sees the shadow's edge`)
  await shot(`${tag}-9-down`)
  check(await press('Average the nine'), `${tag} the average stencil can be picked`); await sleep(200)
  await shot(`${tag}-10-average`)

  await into('details.peek', 'center')
  await b.evaluate(`document.querySelector('details.peek').open = true`); await sleep(200)
  await into('details.peek')
  check(await b.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), `${tag} the open fold does not widen the page`)
  await shot(`${tag}-11-peek`)

  // The switch, both ways.
  await b.evaluate('window.scrollTo(0, 0)'); await sleep(200)
  check(await press('Full'), `${tag} "Full" is in the header`); await sleep(900)
  check((await b.evaluate('location.pathname')).endsWith('/course/02-1-filters-and-edges'), `${tag} Full goes to 02.1`)
  await shot(`${tag}-12-full-02-1`)
  await into('.crosslinks', 'center')
  await shot(`${tag}-13-simpler-version`)
  check(await press('Ms. Snowman'), `${tag} "Ms. Snowman" is in the header`); await sleep(900)
  check((await b.evaluate('location.pathname')).endsWith('/snowman/02-spotting-edges'), `${tag} and back to lesson 02`)

  // Sidebar drawer or column, search, the track home and a stub.
  if (phone) { await b.evaluate(`document.querySelector('.topbar [aria-controls=sidebar]').click()`); await sleep(500); await shot(`${tag}-14-drawer`) }
  await go('/snowman'); await shot(`${tag}-15-home`)
  await go('/snowman/03-what-is-in-the-photo'); await shot(`${tag}-16-stub`)
  await go('/snowman/01-a-grid-of-numbers'); await shot(`${tag}-17-lesson-01`)
  await b.evaluate(`document.querySelector('.search-btn').click()`); await sleep(300)
  await b.send('Input.insertText', { text: 'edge' }); await sleep(300)
  check(await b.evaluate(`[...document.querySelectorAll('.palette-list li .pl-main')].some((e) => e.textContent.includes('edge'))`), `${tag} search finds the edge lesson`)
  await shot(`${tag}-18-search`)
  await go('/glossary#sm-edge'); await shot(`${tag}-19-words`)
  await go('/'); await into('.continue[aria-label^="Ms"]', 'center'); await shot(`${tag}-20-full-home`)
}

// Reduced motion: the sweep jumps to the end instead of animating.
await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
await b.send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false })
await go('/snowman/02-spotting-edges')
await press('Try it on every spot'); await sleep(200)
check(await b.evaluate(`document.querySelector('.everywhere .run').disabled`), 'reduced motion: the whole map appears at once')

check(errors.length === 0, `console errors: ${errors.length} ${errors.slice(0, 4).join(' | ')}`)
b.close()
console.log(fail ? `${fail} failures` : 'all interaction checks pass')
process.exit(fail ? 1 : 0)
