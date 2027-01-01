// Plays lesson 03 with real mouse, touch and key events, in both themes at 1400 and 400px.
// usage: node lesson03.mjs <baseUrl> <outDir> [debugPort]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [baseArg, out, port = '9373'] = process.argv.slice(2)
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
const rect = (sel) => b.evaluate(`(() => { const r = document.querySelector(${q(sel)}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
const into = async (sel) => { await b.evaluate(`(() => { document.querySelector(${q(sel)}).scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -66) })()`); await sleep(250) }
const shot = async (name) => { const r = await b.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, name + '.png'), Buffer.from(r.data, 'base64')) }
const press = (root, label) => b.evaluate(`(() => { const el = [...document.querySelectorAll(${q(root)} + ' button')].find((e) => e.textContent.trim() === ${q(label)}); el?.click(); return !!el })()`)
const key = async (k, code, vk) => {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk })
}
const score = (root, name) => text(`${root} [data-testid="score-${name}"]`)
/** The middle of square (x, y) on a widget's pad. */
const square = async (root, x, y) => { const r = await rect(`${root} .l3-pad svg`); return { x: r.x + ((x + 0.5) / 24) * r.w, y: r.y + ((y + 0.5) / 24) * r.h } }
const drag = async (touch, root, path) => {
  const pts = []
  for (const [x, y] of path) pts.push(await square(root, x, y))
  if (touch) {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts[0]] })
    for (const p of pts.slice(1)) await b.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [p] })
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...pts[0], button: 'left', buttons: 1, clickCount: 1 })
    for (const p of pts.slice(1)) await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...p, button: 'left', buttons: 1 })
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...pts.at(-1), button: 'left', clickCount: 1 })
  }
  await sleep(200)
}

const D = '#draw-and-spot', H = '#hide-parts'
for (const [theme, width] of [['light', 1400], ['dark', 1400], ['light', 400], ['dark', 400]].filter(([t, w]) => !process.env.ONLY || process.env.ONLY === `${t}_${w}`)) {
  const tag = `${theme}_${width}`
  const phone = width < 500
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
  await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone })
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: phone })
  await b.send('Page.navigate', { url: base + '/snowman/03-what-is-in-the-photo' })
  for (let i = 0; i < 80; i++) { await sleep(150); if (await b.evaluate(`!!document.querySelector('#draw-and-spot')`)) break }
  await sleep(600)
  await shot(`${tag}-0-top`)
  await into(D)
  check((await score(D, 'cat')) === '10', `${tag} starts with the cat, cat 10`)
  await shot(`${tag}-1-cat`)
  await press(D, 'Giraffe'); await sleep(150)
  check((await score(D, 'cat')) === '7' && (await text(`${D} [data-testid="says"]`)).includes('says: cat'), `${tag} the giraffe is called a cat with 7`)
  await shot(`${tag}-2-giraffe`)

  // Draw a house from scratch: roof, walls, floor.
  await press(D, 'Blank page'); await sleep(150)
  await into(`${D} .l3-pad`)
  const y0 = await b.evaluate('window.scrollY')
  for (const s of [[[11, 2], [2, 11]], [[11, 2], [20, 11]], [[4, 11], [4, 21]], [[18, 11], [18, 21]], [[4, 21], [18, 21]]]) await drag(phone, D, s)
  check((await score(D, 'house')) === '10', `${tag} a house drawn by ${phone ? 'finger' : 'mouse'} scores 10 (got ${await score(D, 'house')})`)
  check(Math.abs((await b.evaluate('window.scrollY')) - y0) < 2, `${tag} drawing does not scroll the page`)
  await shot(`${tag}-3-drawn`)

  // Keyboard: ink one square.
  await press(D, 'Blank page'); await sleep(100)
  await b.evaluate(`document.querySelector('${D} .l3-pad').focus()`)
  await key(' ', 'Space', 32); await key('ArrowRight', 'ArrowRight', 39); await sleep(150)
  check((await text(`${D} [data-testid="says"]`)).includes('No part found yet'), `${tag} the keyboard can draw`)
  await press(D, 'Fish'); await sleep(100)
  await into(`${D} .l3-maps`); await shot(`${tag}-4-maps`)

  await into(H)
  await shot(`${tag}-5-hide-start`)
  await press(H, 'An ear'); await sleep(150)
  check((await score(H, 'cat')) === '8', `${tag} hiding an ear drops cat to 8`)
  await shot(`${tag}-6-ear`)
  await into(`${H} .l3-pad`)
  await drag(phone, H, [[20, 20], [14, 20], [11, 18]])
  check((await score(H, 'cat')) === '10', `${tag} dragging to the chin leaves cat at 10 (got ${await score(H, 'cat')})`)
  await drag(phone, H, [[11, 18], [8, 9]])
  check(Number(await score(H, 'cat')) < 10, `${tag} dragging onto an eye drops the score (got ${await score(H, 'cat')})`)
  await shot(`${tag}-7-dragged`)
  await b.evaluate(`document.querySelector('${H} .l3-pad').focus()`)
  await key('ArrowDown', 'ArrowDown', 40); await sleep(100)
  await press(H, 'Giraffe'); await press(H, 'The long neck'); await sleep(150)
  check((await score(H, 'cat')) === '7', `${tag} hiding the giraffe's neck leaves cat at 7`)
  await into(H); await shot(`${tag}-8-neck`)

  await b.evaluate(`document.querySelector('details.peek').open = true`); await sleep(150)
  await into('.trust'); await shot(`${tag}-9-trust`)
  await into('details.peek'); await shot(`${tag}-10-peek`)
  check(await b.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), `${tag} no horizontal overflow`)
}
check(errors.length === 0, `console errors: ${errors.length} ${errors.slice(0, 4).join(' | ')}`)
b.close()
console.log(fail ? `${fail} failures` : 'all checks pass')
process.exit(fail ? 1 : 0)
