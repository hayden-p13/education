// Plays lesson 07 with real mouse, touch and key events. Run one theme and width at a time.
// usage: node lesson07.mjs <baseUrl> <outDir> <debugPort> <light|dark> <1400|400>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [baseArg, out, port = '9397', theme = 'light', w = '1400'] = process.argv.slice(2)
const base = baseArg.replace(/\/+$/, '')
const width = Number(w)
const phone = width < 500
const tag = `${theme}_${width}`
mkdirSync(out, { recursive: true })
const b = await launch(out, Number(port))
const errors = []
b.on((m) => {
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url ?? ''))
})
let fail = 0
const check = (ok, msg) => { if (!ok) fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${tag} ${msg}`) }
const q = JSON.stringify
const text = (id) => b.evaluate(`document.querySelector('[data-testid="${id}"]')?.textContent ?? null`)
const el = (sel) => `document.querySelector(${q(sel)})`
const rect = (sel) => b.evaluate(`(() => { const r = ${el(sel)}.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
const into = async (sel) => { await b.evaluate(`(() => { ${el(sel)}.scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -66) })()`); await sleep(250) }
const shot = async (name) => { const r = await b.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, `${tag}-${name}.png`), Buffer.from(r.data, 'base64')) }
const press = async (label) => { await b.evaluate(`[...document.querySelectorAll('.prose button')].find((e) => e.textContent.trim() === ${q(label)}).click()`); await sleep(120) }
const key = async (k, vk) => {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: vk })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: vk })
  await sleep(120)
}
// A click or tap at a fraction across an element.
const point = async (sel, fx, fy = 0.5) => {
  await b.evaluate(`${el(sel)}.scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(150)
  const r = await rect(sel)
  const p = { x: r.x + fx * r.w, y: r.y + fy * r.h }
  if (phone) {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] })
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', buttons: 1, clickCount: 1 })
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 })
  }
  await sleep(250)
}
const DIST = 'input[aria-label="Distance of the mug"]'
const GAP = 'input[aria-label="Gap between the cameras"]'
const how = phone ? 'tap' : 'click'

await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone })
await b.send('Emulation.setTouchEmulationEnabled', { enabled: phone })
await b.send('Page.navigate', { url: base + '/snowman/07-two-views' })
for (let i = 0; i < 80; i++) { await sleep(150); if (await b.evaluate(`!!${el(GAP)}`)) break }
await sleep(600)
await shot('0-top')

await point(DIST, 0.01)
check((await text('l7-mug-jump')) === '47 pixels', `${how} on the near end: ${await text('l7-mug-jump')}`)
await into('.l7'); await shot('1-near')
await b.evaluate(`${el(DIST)}.focus()`)
await key('End', 35)
check((await text('l7-mug-jump')) === '11 pixels', `keyboard to the far end: ${await text('l7-mug-jump')}`)
await into('.l7'); await shot('2-far')

await point(GAP, 0.99)
check((await text('l7-gap')) === '30 cm', `${how} on the wide end: ${await text('l7-gap')}`)
check((await text('l7-star')).includes('cannot see it'), 'wide gap hides the star')
await into(GAP); await shot('3-wide')
await press('Plain mug')
check((await text('l7-match')).includes('Cannot tell'), 'plain middle has no match')
await into(GAP); await shot('4-plain-wide')
await b.evaluate(`${el(GAP)}.focus()`)
await key('Home', 36); await key('ArrowRight', 39)
check((await text('l7-gap')) === '6 cm', `keyboard gap: ${await text('l7-gap')}`)
await into(GAP); await shot('5-plain-narrow')
await press('Frame its left outline')
check((await text('l7-match')).includes('1.2 m'), 'plain outline is found')
await into(GAP); await shot('6-outline')
await press('Striped mug')
await point('[data-testid="view-left"]:has(.l7-frame)', 222 / 320, 111 / 180)
check((await text('l7-match')).includes('1.2 m'), `${how} on the left picture moves the frame: ${await text('l7-match')}`)
await into('[data-testid="l7-match"]'); await shot('7-answers')

await into('.analogy'); await shot('8-analogy')
await into('.dated'); await shot('9-dated')
await into('.explain'); await shot('10-explain')
await b.evaluate(`${el('details.peek')}.open = true`); await sleep(100)
await into('details.peek'); await shot('11-peek')
check(await b.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'no horizontal overflow')
check(errors.length === 0, `console errors: ${errors.length} ${errors.slice(0, 4).join(' | ')}`)
b.close()
process.exit(fail ? 1 : 0)
