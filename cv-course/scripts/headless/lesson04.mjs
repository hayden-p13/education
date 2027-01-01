// Plays lesson 04 with real mouse, touch and key events. Run one theme and width at a time.
// usage: node lesson04.mjs <baseUrl> <outDir> <debugPort> <light|dark> <1400|400>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [baseArg, out, port = '9384', theme = 'light', w = '1400'] = process.argv.slice(2)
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
const text = (sel) => b.evaluate(`document.querySelector(${q(sel)})?.textContent ?? null`)
const rect = (sel) => b.evaluate(`(() => { const r = document.querySelector(${q(sel)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
const into = async (sel) => { await b.evaluate(`(() => { document.querySelector(${q(sel)}).scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -66) })()`); await sleep(250) }
const shot = async (name) => { const r = await b.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, `${tag}-${name}.png`), Buffer.from(r.data, 'base64')) }
const press = (label) => b.evaluate(`(() => { const el = [...document.querySelectorAll('.prose button')].find((e) => e.textContent.trim() === ${q(label)}); el?.click(); return !!el })()`)
const key = async (k, vk, modifiers = 0) => {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: vk, modifiers })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: vk, modifiers })
  await sleep(100)
}
const drag = async (from, to) => {
  const r = await rect('.l4-pad')
  const [a, c] = [from, to].map(([x, y]) => ({ x: r.x + (x / 360) * r.w, y: r.y + (y / 220) * r.h }))
  const mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }
  if (phone) {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [a] })
    for (const p of [mid, c]) await b.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] })
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...a, button: 'left', buttons: 1, clickCount: 1 })
    for (const p of [mid, c]) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...p, button: 'left', buttons: 1 })
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...c, button: 'left', clickCount: 1 })
  }
  await sleep(200)
}

await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone })
await b.send('Emulation.setTouchEmulationEnabled', { enabled: phone })
await b.send('Page.navigate', { url: base + '/snowman/04-finding-and-counting' })
for (let i = 0; i < 80; i++) { await sleep(150); if (await b.evaluate(`!!document.querySelector('#shelf')`)) break }
await sleep(600)
await shot('0-top')
await into('#draw-box')
await shot('1-mug')
await into('.l4-pad')
const y0 = await b.evaluate('window.scrollY')
await drag([96, 52], [236, 184])
const drawn = await text('[data-testid="mug-overlap"]')
check(Number(drawn.match(/\d+/)?.[0]) >= 95, `a box drawn by ${phone ? 'finger' : 'mouse'} on the mug: ${drawn}`)
check(Math.abs((await b.evaluate('window.scrollY')) - y0) < 2, 'drawing does not scroll the page')
await shot('2-drawn')
await press('Much too big'); await sleep(100)
await shot('3-big')
await b.evaluate(`document.querySelector('.l4-pad').focus()`)
const before = await text('[data-testid="mug-overlap"]')
await key('ArrowLeft', 37, 8)
check((await text('[data-testid="mug-overlap"]')) !== before, 'Shift and arrow resizes the box')

await into('#shelf')
check((await text('[data-testid="count"]')) === '16', 'the shelf starts with all 16 boxes')
await shot('4-shelf-all')
await b.evaluate(`document.querySelector('#shelf input').focus()`)
for (const [k, vk, times, want, name] of [['Home', 36, 1, '4', '5-low'], ['ArrowRight', 39, 3, '7', '6-mid'], ['ArrowRight', 39, 4, '8', '7-lucky'], ['ArrowRight', 39, 3, '9', '8-strict']]) {
  for (let i = 0; i < times; i++) await key(k, vk)
  const got = await text('[data-testid="count"]')
  check(got === want, `keyboard slider, count ${got} (want ${want})`)
  await shot(name)
}
const r = await rect('#shelf input')
const end = { x: r.x + r.w - 2, y: r.y + r.h / 2 }
if (phone) {
  await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [end] })
  await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
} else {
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...end, button: 'left', buttons: 1, clickCount: 1 })
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...end, button: 'left', clickCount: 1 })
}
await sleep(150)
check((await text('[data-testid="count"]')) === '16', `${phone ? 'tapping' : 'clicking'} the slider's right end`)
await b.evaluate(`document.querySelector('details.peek').open = true`); await sleep(100)
await into('.analogy'); await shot('9-analogy')
await into('details.peek'); await shot('10-peek')
check(await b.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'no horizontal overflow')
check(errors.length === 0, `console errors: ${errors.length} ${errors.slice(0, 4).join(' | ')}`)
b.close()
process.exit(fail ? 1 : 0)
