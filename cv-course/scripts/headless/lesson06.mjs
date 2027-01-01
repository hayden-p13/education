// Plays lesson 06 with real mouse, touch and key events. Run one theme and width at a time.
// usage: node lesson06.mjs <baseUrl> <outDir> <debugPort> <light|dark> <1400|400>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [baseArg, out, port = '9396', theme = 'light', w = '1400'] = process.argv.slice(2)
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
const key = async (k, vk, modifiers = 0) => {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: vk, modifiers })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: vk, modifiers })
  await sleep(100)
}
const touch = (type, p) => b.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] })
const mouse = (type, p, buttons) => b.send('Input.dispatchMouseEvent', { type, ...p, button: 'left', buttons, clickCount: 1 })
const tap = async (p) => {
  if (phone) { await touch('touchStart', p); await touch('touchEnd') } else { await mouse('mousePressed', p, 1); await mouse('mouseReleased', p, 0) }
  await sleep(200)
}
const drag = async (a, c) => {
  const mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }
  if (phone) {
    await touch('touchStart', a); await touch('touchMove', mid); await touch('touchMove', c); await touch('touchEnd')
  } else {
    await mouse('mousePressed', a, 1); await mouse('mouseMoved', mid, 1); await mouse('mouseMoved', c, 1); await mouse('mouseReleased', c, 0)
  }
  await sleep(200)
}
const centerOf = async (label) => {
  const p = await b.evaluate(`(() => { const el = [...document.querySelectorAll('.prose button')].find((e) => e.textContent.trim() === ${q(label)}); el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`)
  await sleep(150)
  return p
}

await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone })
await b.send('Emulation.setTouchEmulationEnabled', { enabled: phone })
await b.send('Page.navigate', { url: base + '/snowman/06-the-flat-photo' })
for (let i = 0; i < 80; i++) { await sleep(150); if (await b.evaluate(`!!document.querySelector('#trace-blocks')`)) break }
await sleep(600)
await shot('0-top')
const says = () => text('[data-testid="l6-match"]')
await into('#trace-blocks')
await shot('1-trace')
check((await says()).includes('too big'), 'starts unmatched')

// drag the block in the side view: x is in cm from the eye
await into('.l6-sideview')
const at = async (cm) => { const r = await rect('.l6-sideview'); return { x: r.x + ((cm + 7) / 99) * r.w, y: r.y + r.h / 2 } }
const y0 = await b.evaluate('window.scrollY')
await drag(await at(30), await at(45))
check((await says()).includes('45 cm away') && (await says()).includes('A match'), `dragged by ${phone ? 'finger' : 'mouse'}: ${await says()}`)
const y1 = await b.evaluate('window.scrollY'); check(Math.abs(y1 - y0) < 2, 'dragging sideways does not scroll the page ' + y0 + ' ' + y1)
await shot('2-side-match')
await into('#trace-blocks')
await shot('3-match')

// keyboard: back to the first block, then a smaller nearer match
await b.evaluate(`document.querySelector('[data-testid="l6-dist"]').focus()`)
await key('Home', 36); await key('ArrowRight', 39)
await b.evaluate(`document.querySelector('[data-testid="l6-size"]').focus()`)
await key('Home', 36); await key('ArrowRight', 39); await key('ArrowRight', 39)
check((await says()).includes('first block again'), 'keyboard reaches the first block')
await key('ArrowLeft', 37)
await b.evaluate(`document.querySelector('[data-testid="l6-dist"]').focus()`)
await key('ArrowLeft', 37)
check((await says()).includes('3 cm wide, 15 cm away'), `keyboard smaller nearer match: ${await says()}`)
await b.evaluate(`document.querySelector('[data-testid="l6-size"]').scrollIntoView({ block: 'center', behavior: 'instant' })`); await sleep(150)
const s = await rect('[data-testid="l6-size"]')
await tap({ x: s.x + s.w - 2, y: s.y + s.h / 2 })
check((await says()).includes('too big'), `${phone ? 'tapping' : 'clicking'} the width slider's right end: ${await says()}`)

await into('#coin-plate')
await shot('4-plate')
await tap(await centerOf('Lay a coin on the table'))
check((await text('[data-testid="l6-ruler"]')).includes('about 12 cm'), 'coin gives a width')
await into('#coin-plate')
await shot('5-coin')
await tap(await centerOf('5 pancakes'))
check((await text('[data-testid="l6-stack"]')).includes('9.6 cm'), 'five pancakes')
await into('[data-testid="l6-stack"]')
await shot('6-stack5')
await b.evaluate(`[...document.querySelectorAll('.prose button')].find((e) => e.textContent.trim() === '1 pancake').focus()`)
await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' })
await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 })
await sleep(150)
check((await text('[data-testid="l6-stack"]')).includes('11.5 cm'), 'keyboard picks one pancake')
await into('[data-testid="l6-stack"]')
await shot('7-stack1')
await b.evaluate(`document.querySelector('details.peek').open = true`); await sleep(100)
await into('.analogy'); await shot('9-analogy')
await into('.explain'); await shot('10-explain')
await into('details.peek'); await shot('11-peek')
check(await b.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'no horizontal overflow')
check(errors.length === 0, `console errors: ${errors.length} ${errors.slice(0, 4).join(' | ')}`)
b.close()
process.exit(fail ? 1 : 0)
