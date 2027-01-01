// Plays lesson 01 with real mouse, touch and key events in both themes and two widths. Saves screenshots.
// usage: node lesson01.mjs <baseUrl> <outDir> [debugPort]
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, screenshot, sleep } from './cdp.mjs'

const [baseArg, out, port = '9372'] = process.argv.slice(2)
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
const into = async (sel) => { await b.evaluate(`(() => { document.querySelector(${q(sel)}).scrollIntoView({ block: 'start', behavior: 'instant' }); window.scrollBy(0, -66) })()`); await sleep(250) }
const shot = async (name) => { const r = await b.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, name + '.png'), Buffer.from(r.data, 'base64')) }
/** Center of an element, or a point inside it given as shares of its size. */
const point = (expr, fx = 0.5, fy = 0.5) => b.evaluate(`(() => { const r = (${expr}).getBoundingClientRect(); return { x: r.x + r.width * ${fx}, y: r.y + r.height * ${fy} } })()`)
const button = (label) => `[...document.querySelectorAll('main button')].find((e) => e.textContent.trim() === ${q(label)})`
let phone = false
const tap = async (p) => {
  if (phone) {
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] })
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', buttons: 1, clickCount: 1 })
    await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 })
  }
  await sleep(150)
}
const key = async (name, code) => {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code: name, windowsVirtualKeyCode: code })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code: name, windowsVirtualKeyCode: code })
  await sleep(120)
}

for (const [theme, width] of [['light', 1400], ['dark', 1400], ['light', 400], ['dark', 400]].filter(([t, w]) => !process.env.ONLY || process.env.ONLY === `${t}_${w}`)) {
  const tag = `${theme}_${width}`
  phone = width < 500
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
  await b.send('Emulation.setDeviceMetricsOverride', { width, height: phone ? 800 : 900, deviceScaleFactor: 1, mobile: phone })
  await b.send('Emulation.setTouchEmulationEnabled', { enabled: phone })
  await b.send('Page.navigate', { url: base + '/snowman/01-a-grid-of-numbers' })
  for (let i = 0; i < 100; i++) { await sleep(150); if (await b.evaluate(`!!document.querySelector('#color-numbers')`)) break }
  await sleep(600)
  await shot(`${tag}-0-top`)

  await into('#tiny-picture'); await shot(`${tag}-1-numbers`)
  await tap(await point(button('Numbers and shades')))
  await tap(await point(`document.querySelectorAll('.l01-cell')[0]`))
  check((await b.evaluate(`document.querySelectorAll('.l01-cell')[0].getAttribute('aria-pressed')`)) === 'true', `${tag} tapping a square picks it`)
  await key('ArrowRight', 39)
  check((await b.evaluate(`document.activeElement.getAttribute('aria-label')`))?.startsWith('row 1, column 2'), `${tag} arrow keys move between squares`)
  await b.evaluate(`document.querySelector('#tiny-picture input[type=range]').focus()`)
  const was = await b.evaluate(`document.querySelectorAll('.l01-cell')[1].textContent`)
  await key('ArrowLeft', 37)
  check(Number(await b.evaluate(`document.querySelectorAll('.l01-cell')[1].textContent`)) === Number(was) - 1, `${tag} the slider changes that square`)
  await shot(`${tag}-2-both`)
  await tap(await point(button('Shades only'))); await shot(`${tag}-3-shades`)

  await into('#apple-detail'); await shot(`${tag}-4-apple-4`)
  const set = async (i, v) => { await b.evaluate(`(() => { const i = document.querySelectorAll('#apple-detail input[type=range]')[${i}]; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, '${v}'); i.dispatchEvent(new Event('input', { bubbles: true })) })()`); await sleep(250) }
  await set(0, 1); await shot(`${tag}-5-apple-8`)
  await set(0, 3); await shot(`${tag}-6-apple-32`)
  await set(0, 5); await shot(`${tag}-7-apple-128`)
  await set(1, 20)
  check((await text('[data-testid=count]')).includes('All 16,384 have changed'), `${tag} brightness changes every number`)
  await shot(`${tag}-8-apple-bright`)
  const before = await text('[data-testid=patch]')
  await tap(await point(`document.querySelector('#apple-detail .l01-pic')`, 0.9, 0.1))
  check((await text('[data-testid=patch]')) !== before, `${tag} tapping the picture moves the window`)

  await into('#color-numbers'); await shot(`${tag}-9-one`)
  await tap(await point(`document.querySelector('#color-numbers .l01-pic')`, 21.5 / 32, 5.5 / 32))
  check((await text('[data-testid=numbers]')).includes('One number: 36') || (await text('[data-testid=numbers]')).includes('One number: 35'), `${tag} tapping the leaf reads it (${await text('[data-testid=numbers]')})`)
  await tap(await point(button('Color')))
  check((await text('[data-testid=numbers]')) === 'Red 40, green 122, blue 40', `${tag} color shows three numbers`)
  await shot(`${tag}-10-color`)
  await tap(await point(button('Red numbers only'))); await shot(`${tag}-11-red`)
  await tap(await point(button('Green numbers only'))); await shot(`${tag}-12-green`)

  await b.evaluate(`document.querySelectorAll('details').forEach((d) => (d.open = true))`); await sleep(200)
  check(await b.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), `${tag} no horizontal overflow (${await b.evaluate('document.documentElement.scrollWidth')})`)
  await screenshot(b, join(out, `${tag}-full.png`))
}

check(errors.length === 0, `console errors: ${errors.length} ${errors.slice(0, 4).join(' | ')}`)
b.close()
console.log(fail ? `${fail} failures` : 'all lesson 01 checks pass')
process.exit(fail ? 1 : 0)
