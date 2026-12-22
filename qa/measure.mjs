import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9600 + Math.floor(Math.random() * 300)
const sizes = [
  [1024, 768],
  [1280, 800],
  [1300, 800],
  [1320, 800],
  [1366, 768],
  [1400, 900],
  [1440, 900],
  [1500, 900],
  [1600, 900],
  [1920, 1080],
  [2560, 1080],
]

const profile = mkdtempSync(join(tmpdir(), 'qa-measure-'))
const chrome = spawn(CHROME, [
  '--headless=new',
  '--enable-unsafe-swiftshader',
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--hide-scrollbars',
  '--disable-gpu-sandbox',
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  'about:blank',
])
chrome.on('error', (e) => console.error('chrome error', e.message))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function target() {
  for (let i = 0; i < 120; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
      const list = await res.json()
      const page = list.find((t) => t.type === 'page')
      if (page) return page.webSocketDebuggerUrl
    } catch {}
    await sleep(250)
  }
  throw new Error('no devtools')
}

const ws = new WebSocket(await target())
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let id = 0
const pending = new Map()
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data)
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id)
    pending.delete(msg.id)
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result)
  }
})
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const callId = ++id
    pending.set(callId, { resolve, reject })
    ws.send(JSON.stringify({ id: callId, method, params }))
  })

const evaluate = async (expression) => {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  return res.result.value
}

await send('Page.enable')
await send('Runtime.enable')

const results = {}
for (const [width, height] of sizes) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: 'http://127.0.0.1:5173/' })
  await sleep(3000)
  results[`${width}x${height}`] = await evaluate(`(() => {
    const vw = window.innerWidth
    const rect = (el) => {
      if (!el) return null
      const r = el.getBoundingClientRect()
      return { l: +r.left.toFixed(1), r: +r.right.toFixed(1), w: +r.width.toFixed(1) }
    }
    const out = {
      vw,
      html: [document.documentElement.scrollWidth, document.documentElement.clientWidth],
      body: [document.body.scrollWidth, document.body.clientWidth],
      docH: document.documentElement.scrollHeight,
      hero: {},
      heroOff: [],
    }
    out.hero.nav = rect(document.querySelector('.nav'))
    out.hero.brand = rect(document.querySelector('.nav-brand'))
    out.hero.links = rect(document.querySelector('.nav-links'))
    out.hero.tail = rect(document.querySelector('.nav-tail'))
    out.hero.readout = rect(document.querySelector('.nav-readout'))
    out.hero.cta = rect(document.querySelector('.nav-cta'))
    out.hero.toggle = rect(document.querySelector('.nav-toggle'))
    out.hero.sticky = rect(document.querySelector('.opening-sticky'))
    out.hero.play = rect(document.querySelector('.opening-play'))
    out.hero.title = rect(document.querySelector('.opening-title'))
    out.hero.foot = rect(document.querySelector('.opening-foot'))
    out.hero.scroll = rect(document.querySelector('.opening-scroll'))
    out.hero.email = rect(document.querySelector('.opening-email'))
    out.hero.progress = rect(document.querySelector('.scroll-progress-bar'))
    for (const el of document.querySelectorAll('.opening *')) {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const r = el.getBoundingClientRect()
      if (!r.width && !r.height) continue
      if (r.right - vw > 0.6 || -r.left > 0.6) {
        out.heroOff.push({
          sel: el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\\s+/).join('.') : ''),
          l: +r.left.toFixed(1),
          r: +r.right.toFixed(1),
          pos: cs.position,
          parentOv: el.parentElement ? getComputedStyle(el.parentElement).overflow : '',
        })
      }
    }
    return out
  })()`)
}

writeFileSync('qa/measure.json', JSON.stringify(results, null, 2))
for (const key in results) {
  const v = results[key]
  const bad = []
  for (const [name, r] of Object.entries(v.hero)) {
    if (!r) continue
    if (r.r > v.vw + 0.6 || r.l < -0.6) bad.push(name + ' ' + JSON.stringify(r))
  }
  console.log('==', key, 'vw', v.vw, 'html', v.html.join('/'), 'body', v.body.join('/'), 'heroOff', v.heroOff.length)
  console.log('   nav boxes', ['brand', 'links', 'tail', 'readout', 'cta', 'toggle'].map((k) => k + ':' + (v.hero[k] ? v.hero[k].l + '-' + v.hero[k].r : 'none')).join(' '))
  if (bad.length) console.log('   OUT', bad.join(' | '))
  if (v.heroOff.length) console.log('   heroOff', JSON.stringify(v.heroOff))
}
ws.close()
chrome.kill()
