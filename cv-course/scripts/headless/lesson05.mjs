// Plays lesson 05 with real mouse, touch and key events. One theme and width per run keeps each run short.
// usage: node lesson05.mjs <baseUrl> <outDir> <light|dark> <width> [debugPort]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [baseArg, out, theme = 'light', w = '1400', port = '9385'] = process.argv.slice(2)
const base = baseArg.replace(/\/+$/, '')
const width = Number(w)
const phone = width < 500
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
const rect = (sel) => b.evaluate(`(() => { const r = document.querySelector(${q(sel)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
const into = async (sel) => { await b.evaluate(`(() => { document.querySelector(${q(sel)}).scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -66) })()`); await sleep(200) }
const shot = async (name) => { const r = await b.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, `${theme}_${width}-${name}.png`), Buffer.from(r.data, 'base64')) }
const press = async (root, label) => { await b.evaluate(`[...document.querySelectorAll(${q(root)} + ' button')].find((e) => e.textContent.trim() === ${q(label)}).click()`); await sleep(120) }
/** Tap pixel (x, y) of the photo, with a finger on a phone. */
const tapAt = async (x, y) => {
  const r = await rect('#lift-out .l5-tap')
  const p = { x: r.x + ((x + 0.5) / 64) * r.w, y: r.y + ((y + 0.5) / 44) * r.h }
  if (phone) {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] })
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 })
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 })
  }
  await sleep(300)
}
const key = async (k, code, vk, extra = {}) => {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, ...extra })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk })
}

const L = '#lift-out', C = '#count-apples'
await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone })
await b.send('Emulation.setTouchEmulationEnabled', { enabled: phone })
await b.send('Page.navigate', { url: base + '/snowman/05-cutting-things-out' })
for (let i = 0; i < 80; i++) { await sleep(150); if (await b.evaluate(`!!document.querySelector('#lift-out')`)) break }
await sleep(600)
await shot('0-top')
await into(L); await shot('1-start')
await into(`${L} .l5-tap`)
check((await text(`${L} [data-testid="l5-says"]`)).includes('already lifted'), 'it opens with the apple lifted')
await tapAt(11, 29)
check((await text('[data-testid="l5-count"]')).includes('appears here'), 'tapping the apple puts it back')
await tapAt(11, 29)
check((await text(`${L} [data-testid="l5-says"]`)).includes('the apple. This'), 'tapping the apple lifts it')
await shot('2-apple')
const n = await text('[data-testid="l5-count"]')
await tapAt(18, 18)
check((await text(`${L} [data-testid="l5-says"]`)).includes('added') && (await text('[data-testid="l5-count"]')) !== n, 'tapping the leaf adds it')
await into(`${L} .l5-lab figure:nth-child(2)`); await shot('3-apple-leaf-cutout')
await into(`${L} .l5-tap`)
await tapAt(33, 27); await shot('4-mug')
await tapAt(45, 25); await shot('5-mug-handle')
await into(`${L} .l5-lab figure:nth-child(2)`); await shot('5b-mug-cutout')
await into(`${L} .l5-tap`)
await tapAt(56, 15); await tapAt(56, 28); await shot('6-glass')
await into(`${L} .l5-lab figure:nth-child(2)`); await shot('6b-glass-cutout')
// Keyboard: a button is a tap.
await press(L, 'Start over')
await press(L, 'The apple')
await b.evaluate(`[...document.querySelectorAll('${L} .l5-row button')][2].focus()`)
await key('Enter', 'Enter', 13, { text: '\r' }); await sleep(150)
check((await text('[data-testid="l5-count"]')).includes('pixels'), 'the keyboard can tap')
await into(C); await shot('7-touching')
check((await text('[data-testid="l5-apples"]')).includes('counted: 1'), 'touching apples count as 1')
await press(C, '“Apple 1” and “apple 2”')
check((await text('[data-testid="l5-apples"]')).includes('counted: 2'), 'told apart they count as 2')
await into(`${C} .l5-lab figure:nth-child(2)`); await shot('8-told-apart')
await press(C, 'All “apple”')
await into(`${C} input`)
await b.evaluate(`document.querySelector('${C} input').focus()`)
for (let i = 0; i < 4; i++) await key('ArrowRight', 'ArrowRight', 39)
await sleep(150)
check((await text('[data-testid="l5-apples"]')).includes('counted: 2'), 'moved apart by arrow keys they count as 2')
await into(C); await shot('9-apart')
await into('.dated'); await shot('10-dated')
await into('.trust'); await shot('11-trust')
check(await b.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'no horizontal overflow')
check(errors.length === 0, `console errors: ${errors.length} ${errors.slice(0, 4).join(' | ')}`)
b.close()
console.log(fail ? `${fail} failures` : 'all checks pass')
process.exit(fail ? 1 : 0)
