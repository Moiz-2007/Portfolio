import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9600 + Math.floor(Math.random() * 300)
const profile = mkdtempSync(join(tmpdir(), 'qa-sweep-'))
const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--remote-debugging-port=' + PORT,
  `--user-data-dir=${profile}`,
  'about:blank',
])
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function target() {
  for (let i = 0; i < 120; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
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
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id)
    pending.delete(m.id)
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result)
  }
})
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const callId = ++id
  pending.set(callId, { resolve, reject })
  ws.send(JSON.stringify({ id: callId, method, params }))
})
const evaluate = async (expression) => {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (res.exceptionDetails) console.error(JSON.stringify(res.exceptionDetails.text))
  return res.result.value
}
await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: 'http://127.0.0.1:5173/' })
await sleep(3000)
console.log('ready', await evaluate(`!!document.querySelector('.opening')`))

const report = []
for (let w = 900; w <= 2200; w += 20) {
  for (const h of [640, 900]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
    const v = await evaluate(`(() => {
      const out = []
      for (const el of document.querySelectorAll('.nav, .nav *, .opening *, .grid-backdrop, .grid-backdrop *')) {
        const cs = getComputedStyle(el)
        if (cs.display === 'none' || cs.visibility === 'hidden') continue
        const r = el.getBoundingClientRect()
        if (!r.width && !r.height) continue
        if (r.right > innerWidth + 0.6) {
          out.push((typeof el.className === 'string' && el.className ? el.className : el.tagName) + ' r=' + r.right.toFixed(1))
        }
      }
      const sticky = document.querySelector('.opening-sticky')
      return {
        over: out.slice(0, 5),
        sticky: sticky ? [sticky.clientWidth, sticky.scrollWidth] : null,
        cw: document.documentElement.clientWidth,
        sw: document.documentElement.scrollWidth,
        iw: innerWidth,
      }
    })()`)
    if (v.over.length || v.sw > v.cw || (v.sticky && v.sticky[1] > v.sticky[0])) report.push({ w, h, ...v })
  }
  if (w % 200 === 0) console.log('at', w, 'issues', report.length)
}
writeFileSync('qa/sweep.json', JSON.stringify(report, null, 2))
console.log('DONE issues', report.length)
ws.close()
chrome.kill()
