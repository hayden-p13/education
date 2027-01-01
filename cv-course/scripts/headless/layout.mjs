// Layout checks: every route x theme x width. Console errors, horizontal overflow, top bar fit, clipped SVG text,
// KaTeX errors, and a full-page screenshot of each view.
// usage: node layout.mjs <baseUrl> <outDir> <route> [<route>...]
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { launch, screenshot, sleep } from './cdp.mjs'

const [baseArg, out, ...routes] = process.argv.slice(2)
const base = baseArg.replace(/\/+$/, '')
mkdirSync(out, { recursive: true })
const b = await launch(out, 9347)
let errors = []
b.on((m) => {
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert')) errors.push('console: ' + m.params.args.map((a) => a.value ?? a.description).join(' '))
  if (m.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text))
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('log: ' + m.params.entry.text + ' ' + (m.params.entry.url ?? ''))
})

const PROBE = `(() => {
  const W = window.innerWidth
  const scrollable = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(s.overflowX) && p !== document.body && p !== document.documentElement) return true } return false }
  const wide = [...document.querySelectorAll('main *, .topbar *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > W + 1 && !scrollable(e) }).slice(0, 6).map((e) => e.tagName + '.' + String(e.className?.baseVal ?? e.className).slice(0, 40) + ' r=' + Math.round(e.getBoundingClientRect().right))
  const bar = [...document.querySelector('.topbar').children].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0)
  const overlap = bar.some((r, i) => i > 0 && r.left < bar[i - 1].right - 0.5) || bar.some((r) => r.right > W + 0.5 || r.left < 0)
  const clipped = [...document.querySelectorAll('main svg text')].filter((t) => { const r = t.getBoundingClientRect(); if (!r.width || !t.textContent.trim() || scrollable(t.ownerSVGElement)) return false; const s = t.ownerSVGElement.getBoundingClientRect(); return r.left < s.left - 1 || r.right > s.right + 1 }).map((t) => t.textContent.trim()).slice(0, 8)
  const sw = document.querySelector('.track-switch')
  const cut = !!sw && sw.scrollWidth > sw.clientWidth
  return { cut, scrollW: document.documentElement.scrollWidth, W, wide, overlap, clipped, katex: document.querySelectorAll('.katex-error').length, widgets: document.querySelectorAll('[data-widget]').length, theme: document.documentElement.getAttribute('data-theme') }
})()`

let fail = 0
const only = process.env.ONLY?.split('_')
for (const theme of only ? [only[0]] : ['light', 'dark']) {
  await b.send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('cv-course-theme', '${theme}') } catch {}` })
  for (const width of only ? [Number(only[1])] : [1400, 400]) {
    await b.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 })
    for (const route of routes) {
      errors = []
      await b.send('Page.navigate', { url: base + route })
      for (let i = 0; i < 80; i++) { await sleep(150); if (await b.evaluate(`document.readyState === 'complete' && !!document.querySelector('h1') && !document.querySelector('.loading')`)) break }
      await sleep(600)
      const h = await b.evaluate('document.documentElement.scrollHeight')
      for (let y = 0; y < h; y += 800) { await b.evaluate(`window.scrollTo(0, ${y})`); await sleep(40) }
      await b.evaluate('window.scrollTo(0, 0)'); await sleep(250)
      const r = await b.evaluate(PROBE)
      await screenshot(b, join(out, `${route.replace(/\W+/g, '_')}_${theme}_${width}.png`))
      const bad = errors.length || r.scrollW > r.W + 1 || r.wide.length || r.overlap || r.cut || r.clipped.length || r.katex || r.theme !== theme
      if (bad) fail++
      console.log(`${bad ? 'FAIL' : 'ok  '} ${route} ${theme} ${width}: widgets=${r.widgets} scrollW=${r.scrollW}/${r.W}`)
      if (errors.length) console.log('   errors:', errors.slice(0, 5))
      if (r.wide.length) console.log('   wide:', r.wide)
      if (r.overlap) console.log('   top bar items overlap or leave the screen')
      if (r.cut) console.log('   header switch is cut off')
      if (r.clipped.length) console.log('   clipped:', r.clipped)
    }
  }
}
b.close()
console.log(fail ? `${fail} failing views` : `all ${routes.length * (only ? 1 : 4)} views clean`)
process.exit(fail ? 1 : 0)
