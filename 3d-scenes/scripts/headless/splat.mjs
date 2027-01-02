// Plays the splat room (lesson 10) like a reader: three modes, by mouse and by touch, both themes, 1400 and 400 px.
// usage: node splat.mjs <baseUrl> <outDir>      (baseUrl of a running preview, for example http://localhost:4323/education/3d-scenes)
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { launch, sleep } from './cdp.mjs'

const [base, out] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const errors = []
const external = []
let b
/** A fresh browser per run, so no touch or scroll state carries over. */
async function fresh() {
  b?.close()
  b = await launch(out)
  b.on((m) => {
    if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(tag + ' console: ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
    if (m.method === 'Runtime.exceptionThrown') errors.push(tag + ' exception: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text))
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(tag + ' log: ' + m.params.entry.text)
    if (m.method === 'Network.requestWillBeSent') {
      const u = m.params.request.url
      if (!u.startsWith(new URL(base).origin) && !u.startsWith('data:') && u !== 'about:blank') external.push(u)
    }
  })
  await b.send('Network.enable')
}

let passed = 0
let failed = 0
let tag = ''
const check = (ok, msg) => {
  if (ok) passed++
  else {
    failed++
    console.log(`FAIL ${tag} ${msg}`)
  }
}
const js = (x) => b.evaluate(x)
const q = JSON.stringify
const stage = (k) => js(`document.querySelector('.sr-stage').dataset[${q(k)}]`)
const num = async (k) => Number(await stage(k))
const txt = (sel) => js(`document.querySelector(${q(sel)})?.textContent ?? ''`)
const settle = () => sleep(350)
let touch = false

async function mouse(type, x, y, extra = {}) {
  await b.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseWheel' ? 'none' : 'left', clickCount: 1, ...extra })
}
const touches = (type, pts) => b.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
async function tapAt(x, y) {
  if (touch) {
    await touches('touchStart', [[x, y]])
    await touches('touchEnd', [])
  } else {
    await mouse('mousePressed', x, y)
    await mouse('mouseReleased', x, y)
  }
  await settle()
}
async function dragBy(x, y, dx, dy) {
  const steps = 8
  if (touch) await touches('touchStart', [[x, y]])
  else await mouse('mousePressed', x, y)
  for (let i = 1; i <= steps; i++) {
    const p = [x + (dx * i) / steps, y + (dy * i) / steps]
    if (touch) await touches('touchMove', [p])
    else await mouse('mouseMoved', ...p, { buttons: 1 })
    await sleep(20)
  }
  if (touch) await touches('touchEnd', [])
  else await mouse('mouseReleased', x + dx, y + dy)
  await settle()
}
/** Viewport box of an element, scrolled to the middle of the screen first. */
async function box(expr) {
  await js(`(${expr}).scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(120)
  return js(`(() => { const r = (${expr}).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })()`)
}
const button = (label) => `[...document.querySelectorAll('[data-widget] button')].find((x) => x.textContent.trim() === ${q(label)} || x.getAttribute('aria-label') === ${q(label)})`
async function press(label) {
  const r = await box(button(label))
  await tapAt(r.x + r.w / 2, r.y + r.h / 2)
}
const canvas = `document.querySelector('.sr-stage canvas[role=application]')`
const cbox = () => box(canvas)
async function key(k, code, vk, text) {
  await b.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text })
  await b.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk })
  await settle()
}
/** A grid of GPU pixels, for "did the picture change". */
const sample = () => js(`(() => { const c = ${canvas}; const out = []; for (let i = 1; i < 10; i++) for (let j = 1; j < 8; j++) out.push(c.splat.gpu(c.clientWidth * i / 10, c.clientHeight * j / 8)); return out })()`)
const differs = (a, c) => a.filter((p, i) => p.some((v, k) => Math.abs(v - c[i][k]) > 12)).length
async function shot(name) {
  await js(`document.querySelector('.sr-modes').scrollIntoView({ block: 'start', behavior: 'instant' }); scrollBy(0, -70)`)
  await sleep(250)
  const r = await b.send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(join(out, `${name}.png`), Buffer.from(r.data, 'base64'))
}
/** From the top of the picture to the bottom of `sel` is no taller than the screen under the top bar. */
async function fits(sel, msg) {
  const span = await js(`document.querySelector(${q(sel)}).getBoundingClientRect().bottom - document.querySelector('.sr-stage').getBoundingClientRect().top`)
  check(span <= 800 - 56, `${msg} (${Math.round(span)} px)`)
}
/** What the phone shows with the picture at the top of the screen. */
async function onScreen(name) {
  await js(`document.querySelector('.sr-stage').scrollIntoView({ block: 'start', behavior: 'instant' }); scrollBy(0, -60)`)
  await sleep(250)
  const r = await b.send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(join(out, `${name}.png`), Buffer.from(r.data, 'base64'))
}
const jumps = {}
const overflow = () => js(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)

async function open(path = '/course/10-drawing-millions') {
  await b.send('Page.navigate', { url: base + path })
  for (let i = 0; i < 80; i++) {
    await sleep(100)
    if (await js(`!!document.querySelector('.sr-stage canvas')?.splat || !!document.querySelector('.sr-fallback')`).catch(() => false)) break
  }
  await sleep(300)
}

const timings = []
for (const width of [1400, 400])
  for (const input of ['mouse', 'touch'])
    for (const theme of ['light', 'dark']) {
      tag = `[${width} ${input} ${theme}]`
      touch = input === 'touch'
      const height = width === 400 ? 800 : 1000
      await fresh()
      await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: width === 400 ? 2 : 1, mobile: width === 400 })
      await b.send('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: 5 })
      await open('/')
      await js(`localStorage.setItem('3d-scenes-theme', ${q(theme)})`)
      await open()
      const name = `${width}-${input}-${theme}`
      check((await js(`document.documentElement.dataset.theme`)) === theme, 'theme applied')
      check((await overflow()) <= 0, `no horizontal overflow (${await overflow()})`)
      const count = await js(`${canvas}.splat.count`)
      check(count > 5000 && (await txt('.sr-note')).includes(count.toLocaleString('en-US')) && (await txt('.sr-note')).includes('synthetic'), 'note gives the count and says synthetic')

      // ---------- Mode 1: look around ----------
      await cbox()
      // The shader must agree with the tested CPU math.
      const diffs = await js(`(() => { const c = ${canvas}; const out = []; for (const [i, j] of [[.5,.6],[.3,.3],[.7,.55],[.2,.75],[.65,.25],[.45,.8]]) { const x = Math.floor(c.clientWidth * i * 1) + .5, y = Math.floor(c.clientHeight * j) + .5; const k = c.width / c.clientWidth; const px = (Math.floor(x * k) + .5) / k, py = (Math.floor(y * k) + .5) / k; const g = c.splat.gpu(px, py), m = c.splat.cpu(px, py); out.push(Math.max(...g.map((v, n) => Math.abs(v - m[n])))) } return out })()`)
      check(Math.max(...diffs) <= 10, `GPU pixels match the CPU compositing math (largest differences ${diffs.map((d) => d.toFixed(1))})`)
      await shot(`${name}-1-look`)
      let r = await cbox()
      const [cx, cy] = [r.x + r.w / 2, r.y + r.h / 2]
      const yaw0 = await num('yaw')
      const before = await sample()
      await dragBy(cx, cy, Math.min(100, r.w / 3), 0)
      const yaw1 = await num('yaw')
      check(yaw1 < yaw0 - 10, `sideways drag turns the room (${yaw0} -> ${yaw1})`)
      check(differs(before, await sample()) > 10, 'the picture changed after the drag')
      if (touch) {
        r = await cbox()
        const y0 = await js('scrollY')
        const [a0, p0] = [await num('yaw'), await num('pitch')]
        await b.send('Input.synthesizeScrollGesture', { x: r.x + r.w / 2, y: r.y + r.h / 2, yDistance: -180, gestureSourceType: 'touch', speed: 800 })
        await sleep(500)
        const y1 = await js('scrollY')
        check(y1 - y0 > 80, `vertical swipe on the canvas scrolls the page (${y0} -> ${y1})`)
        check((await num('yaw')) === a0 && (await num('pitch')) === p0, `and does not move the camera (${a0}, ${p0} -> ${await num('yaw')}, ${await num('pitch')})`)
        r = await cbox()
        const d0 = await num('dist')
        const [mx, my] = [r.x + r.w / 2, r.y + r.h / 2]
        await touches('touchStart', [[mx - 30, my], [mx + 30, my]])
        for (let i = 1; i <= 6; i++) await touches('touchMove', [[mx - 30 - 10 * i, my], [mx + 30 + 10 * i, my]])
        await touches('touchEnd', [])
        await settle()
        check((await num('dist')) < d0 * 0.8, `pinch out zooms in (${d0} -> ${await num('dist')})`)
      } else {
        const p0 = await num('pitch')
        await dragBy(cx, cy, 0, 60)
        check((await num('pitch')) > p0 + 8, 'vertical mouse drag tilts')
        r = await cbox()
        let [s0, d0] = [await js('scrollY'), await num('dist')]
        await mouse('mouseWheel', r.x + r.w / 2, r.y + r.h / 2, { deltaX: 0, deltaY: 120 })
        await sleep(500)
        check((await num('dist')) === d0 && (await js('scrollY')) > s0, 'plain wheel scrolls the page and does not zoom')
        r = await cbox()
        ;[s0, d0] = [await js('scrollY'), await num('dist')]
        await mouse('mouseWheel', r.x + r.w / 2, r.y + r.h / 2, { deltaX: 0, deltaY: -40, modifiers: 2 })
        await sleep(400)
        check((await num('dist')) < d0 && (await js('scrollY')) === s0, 'ctrl + wheel zooms and does not scroll')
      }
      let d0 = await num('dist')
      await press('Zoom out')
      check((await num('dist')) > d0, 'zoom out button')
      await press('Reset')
      check((await num('yaw')) === 38 && (await num('pitch')) === 23 && (await num('dist')) === 5.4, 'Reset restores the first view')
      await press('Play')
      await sleep(700)
      const moving = await num('yaw')
      await press('Pause')
      const stopped = await num('yaw')
      await sleep(400)
      check(moving !== 38 && (await num('yaw')) === stopped, `Play turns the room, Pause stops it (${moving}, ${stopped})`)
      await press('Step →')
      check(Math.abs(Math.abs((await num('yaw')) - stopped) - 1.5) < 0.11, 'Step turns 1.5 degrees')
      await js(`${canvas}.focus()`)
      await key('0', 'Digit0', 48, '0')
      await key('ArrowLeft', 'ArrowLeft', 37)
      check((await num('yaw')) === 42, `arrow key turns (${await num('yaw')})`)
      await key('+', 'Equal', 187, '+')
      check((await num('dist')) < 5.4, 'plus key zooms')
      await key('0', 'Digit0', 48, '0')

      // ---------- Mode 2: take it apart ----------
      await press('2. Take it apart')
      check((await txt('[data-fact=part]')).includes('sofa seat cushion'), 'a splat is already open')
      const full = await sample()
      let slider = await box(`document.querySelector('[data-widget] input[type=range]')`)
      await tapAt(slider.x + 3, slider.y + slider.h / 2)
      check((await num('size')) <= 0.1, `slider to the left end shrinks splats (${await stage('size')})`)
      check(differs(full, await sample()) > 25, 'the picture turns into dots')
      await shot(`${name}-2-dots`)
      slider = await box(`document.querySelector('[data-widget] input[type=range]')`)
      await tapAt(slider.x + slider.w - 3, slider.y + slider.h / 2)
      check((await num('size')) >= 0.94, 'and back to full size')
      // Tap the rug: its splat opens.
      r = await cbox()
      const was = await stage('selected')
      await tapAt(r.x + r.w * 0.45, r.y + r.h * 0.83)
      const now = await stage('selected')
      const part = await txt('[data-fact=part]')
      check(now !== was && /rug|floor/.test(part), `tapping the floor in front opens a rug or floor splat (${part})`)
      const at = await js(`${canvas}.splat.screen(${now})`)
      check(Math.hypot(at[0] - r.w * 0.45, at[1] - r.h * 0.83) < 45, 'its center is where we tapped')
      check((await js(`document.querySelectorAll('[data-testid=outline] ellipse').length`)) === 2, 'outline is drawn on the picture')
      for (const f of ['center', 'scale', 'rotation', 'opacity', 'color', 'outline']) check(/\d/.test(await txt(`[data-fact=${f}]`)), `inspector shows ${f}`)
      const scale = await txt('[data-fact=scale]')
      const outline = await txt('[data-fact=outline]')
      const strip = await js(`[...document.querySelectorAll('[data-strip]')].map((x) => x.dataset.strip)`)
      check(new Set(strip).size >= 3, `outline differs between view angles (${strip.join(' ')})`)
      r = await cbox()
      await dragBy(r.x + r.w / 2, r.y + r.h / 2, Math.min(110, r.w / 3), 0)
      check((await txt('[data-fact=outline]')) !== outline && (await txt('[data-fact=scale]')) === scale, 'turning changes the outline and not the 3D axis lengths')
      await press('Open another splat')
      check((await stage('selected')) !== now, 'Open another splat')
      const s1 = await stage('selected')
      await js(`${canvas}.focus()`)
      await key('n', 'KeyN', 78, 'n')
      check((await stage('selected')) !== s1, 'n key opens the next example')
      const s2 = await stage('selected')
      await key('Enter', 'Enter', 13, '\r')
      check((await stage('selected')) !== s2, 'Enter opens the splat in the middle')
      await press('Reset')
      await shot(`${name}-2-apart`)
      if (width === 400) {
        await fits('.sr-strip', 'mode 2: picture and outline strip fit one screen')
        await fits('.sr-facts', 'mode 2: picture and splat facts fit one screen')
        await onScreen(`${name}-2-screen`)
      }
      check((await overflow()) <= 0, 'no overflow in take apart')

      // ---------- Mode 3: break the order ----------
      await press('3. Break the order')
      const wrong = async () => {
        for (let i = 0; i < 30; i++) {
          await sleep(100)
          const w = await stage('wrong')
          if (w !== '') return Number(w)
        }
        return NaN
      }
      const depths = () => js(`[...document.querySelectorAll('[data-testid=pixel] li')].map((x) => Number(x.dataset.depth))`)
      const colors = () => js(`[...document.querySelectorAll('[data-testid=pixel] [data-color]')].map((x) => x.dataset.color)`)
      const falling = (d) => d.every((v, i) => i === 0 || v <= d[i - 1] + 0.002)
      await sleep(300)
      check((await wrong()) === 0, 'sorted: no wrong pixels')
      let d = await depths()
      let c = await colors()
      check(d.length > 2 && falling(d) && c[0] === c[1], `sorted: layers go far to near (${d}) and both swatches agree`)
      const good = await sample()
      await press('No sorting')
      await sleep(400)
      const none = await wrong()
      d = await depths()
      c = await colors()
      check(none > 0.08, `no sorting: many wrong pixels (${none})`)
      check(!falling(d) && c[0] !== c[1], `no sorting: layers jump in depth (${d}) and the pixel color is off (${c})`)
      check(differs(good, await sample()) > 6, 'no sorting: the picture visibly changed')
      await shot(`${name}-3-none`)
      if (width === 400) {
        await fits('.sr-result', 'mode 3: picture and share fit one screen')
        await fits('[data-testid=pixel]', 'mode 3: picture and pixel readout fit one screen (no sorting)')
        await onScreen(`${name}-3-screen`)
        const tops = await js(`[...document.querySelectorAll('.sr-cam > *')].map((x) => { const r = x.getBoundingClientRect(); return Math.round(r.y + r.height / 2) })`)
        check(Math.max(...tops) - Math.min(...tops) <= 2, `zoom and look buttons share one row (${tops})`)
      }
      // Tap elsewhere: the cross and the readout move.
      const panel = await txt('[data-testid=pixel]')
      r = await cbox()
      await tapAt(r.x + r.w * 0.3, r.y + r.h * 0.8)
      check((await txt('[data-testid=pixel]')) !== panel, 'tap moves the cross')
      await press('Sorted far to near')
      await press('Frozen from an old view')
      await sleep(400)
      const frozenNow = await wrong()
      check(frozenNow === 0, `just frozen: still correct (${frozenNow})`)
      r = await cbox()
      await dragBy(r.x + r.w / 2, r.y + r.h / 2, Math.min(130, r.w / 3), 0)
      await sleep(300)
      const turned = await wrong()
      check(turned > 0.005, `frozen then turned: wrong pixels appear (${turned})`)
      await press('Jump to a far view')
      await sleep(400)
      const far = await wrong()
      check(far > turned && far > 0.15, `a far view is much worse (${turned} -> ${far})`)
      check((await num('yaw')) === 3 && (await num('pitch')) === 62, 'the jump lands on the chosen view')
      const cc = await colors()
      check(cc[0] !== cc[1], `the cross sits on a wrong pixel (${cc})`)
      if (!(name in jumps)) jumps[name] = far
      await shot(`${name}-3-far`)
      const tick = await box(`[...document.querySelectorAll('[data-widget] label')].find((x) => x.textContent === 'mark wrong pixels')`)
      await tapAt(tick.x + tick.w / 2, tick.y + tick.h / 2)
      await sleep(400)
      const marked = await js(`(() => { const c = document.querySelector('[data-testid=marks]'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n / (c.width * c.height) })()`)
      check(Math.abs(marked - (await wrong())) < 0.002, `marked pixels equal the reported share (${marked.toFixed(4)})`)
      check((await js(`getComputedStyle(${canvas}).filter`)).includes('grayscale'), 'right pixels fade to gray while marking')
      if (width === 400) await fits('[data-testid=pixel]', 'mode 3: picture and pixel readout fit one screen')
      await shot(`${name}-3-frozen`)
      check((await overflow()) <= 0, 'no overflow in break the order')

      // ---------- Frame time ----------
      await press('1. Look around')
      await press('Reset')
      await cbox()
      const draw = await js(`(() => { const c = ${canvas}; const t = []; for (let i = 0; i < 40; i++) t.push(c.splat.time()); t.sort((a, b) => a - b); return { median: t[20], p95: t[38], px: c.width + 'x' + c.height, gpu: c.splat.info } })()`)
      await press('Play')
      await cbox()
      const frames = await js(`new Promise((done) => { const t = []; let last = performance.now(); const f = (now) => { t.push(now - last); last = now; if (t.length < 120) requestAnimationFrame(f); else { t.sort((a, b) => a - b); done({ median: t[60], p95: t[114] }) } }; requestAnimationFrame(f) })`)
      await press('Pause')
      timings.push({ run: name, canvas: draw.px, drawMs: +draw.median.toFixed(1), drawP95: +draw.p95.toFixed(1), rafMs: +frames.median.toFixed(1), rafP95: +frames.p95.toFixed(1), gpu: draw.gpu })
      check(draw.median < 33, `draw is under 33 ms (${draw.median})`)
    }

tag = '[extras]'
touch = false
await fresh()
await b.send('Emulation.setTouchEmulationEnabled', { enabled: false })
await b.send('Emulation.setDeviceMetricsOverride', { width: 400, height: 800, deviceScaleFactor: 2, mobile: true })
await open()
// A slower main thread, as a stand-in for a phone's CPU (the GPU is still this computer's).
await b.send('Emulation.setCPUThrottlingRate', { rate: 4 })
await js(`${canvas}.scrollIntoView({ block: 'center' })`)
await press('Play')
await cbox()
const slow = await js(`new Promise((done) => { const t = []; let last = performance.now(); const f = (now) => { t.push(now - last); last = now; if (t.length < 90) requestAnimationFrame(f); else { t.sort((a, b) => a - b); done({ median: t[45], p95: t[85] }) } }; requestAnimationFrame(f) })`)
await press('Pause')
timings.push({ run: '400, CPU throttled 4x', rafMs: +slow.median.toFixed(1), rafP95: +slow.p95.toFixed(1) })
// The heaviest mode: wrong order, measured and painted while the room turns.
await press('3. Break the order')
await press('No sorting')
await cbox()
const w0 = await stage('wrong')
await press('Play')
await cbox()
const seen = new Set()
for (let i = 0; i < 12; i++) {
  await sleep(150)
  seen.add(await stage('wrong'))
}
check(seen.size > 2, `the wrong-pixel share keeps updating while the room turns (${[...seen]}, was ${w0})`)
const heavy = await js(`new Promise((done) => { const t = []; let last = performance.now(); const f = (now) => { t.push(now - last); last = now; if (t.length < 90) requestAnimationFrame(f); else { t.sort((a, b) => a - b); done({ median: t[45], p95: t[85] }) } }; requestAnimationFrame(f) })`)
await press('Pause')
await b.send('Emulation.setCPUThrottlingRate', { rate: 1 })
timings.push({ run: '400, CPU 4x, wrong order', rafMs: +heavy.median.toFixed(1), rafP95: +heavy.p95.toFixed(1) })

// A live theme switch repaints the canvas background.
const corner = () => js(`(() => { const c = ${canvas}; return c.splat.gpu(c.clientWidth - 3, c.clientHeight - 3) })()`)
await js(`document.documentElement.dataset.theme = 'light'`)
await sleep(300)
const light = await corner()
await js(`document.documentElement.dataset.theme = 'dark'`)
await sleep(300)
check((await corner()).join() !== light.join(), 'theme switch repaints the canvas')

// Reduced motion: nothing moves on its own.
await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
await open()
await cbox()
await sleep(1500)
check((await num('yaw')) === 38, 'reduced motion: the view stays put')
await b.send('Emulation.setEmulatedMedia', { features: [] })

// Leaving the page frees the WebGL context.
await js(`window.__canvas = ${canvas}; 0`)
await js(`document.querySelector('a[href$="/course/09-one-splat"]').click()`)
await sleep(600)
check((await js(`!window.__canvas.isConnected && window.__canvas.getContext('webgl2').isContextLost()`)) === true, 'leaving the page releases the WebGL context')

// No WebGL2: a clear message, no crash.
await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a) }` })
await open()
check((await txt('.sr-fallback')).includes('needs WebGL2'), 'fallback message without WebGL2')
check((await overflow()) <= 0, 'fallback fits at 400 px')
await shot('fallback-400')

tag = '[all]'
check(errors.length === 0, `console errors or warnings: ${errors.slice(0, 5).join(' | ')}`)
check(external.length === 0, `external requests: ${external.slice(0, 5)}`)
b.close()
console.table(timings.map((t) => ({ ...t, gpu: undefined })), Object.keys(timings[0]).filter((k) => k !== 'gpu'))
console.log('GPU:', timings[0]?.gpu)
console.log('wrong share after the jump:', JSON.stringify(jumps))
console.log(`${passed} checks passed, ${failed} failed`)
process.exitCode = failed ? 1 : 0
