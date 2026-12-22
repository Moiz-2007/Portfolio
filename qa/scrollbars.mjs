import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9600 + Math.floor(Math.random() * 300)
const sizes = [
  [1366, 768],
  [1440, 900],
  [1512, 982],
  [1680, 1050],
  [1920, 1080],
  [2560, 1440],
]
const profile = mkdtempSync(join(tmpdir(), 'qa-scroll-'))
const chrome = spawn(CHROME, [
  '--headless=new',
  '--enable-unsafe-swiftshader',
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--disable-gpu-sandbox',
  `--remote-debugging-port=${PORT}`,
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

for (const [width, height] of sizes) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: 'http://127.0.0.1:5173/' })
  await sleep(6000)
  const info = await evaluate(`(() => {
    const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return [+b.left.toFixed(2), +b.right.toFixed(2)] }
    const st = document.querySelector('.opening-sticky')
    return {
      iw: innerWidth,
      cw: document.documentElement.clientWidth,
      sbw: innerWidth - document.documentElement.clientWidth,
      nav: r('.nav'),
      cta: r('.nav-cta'),
      toggle: r('.nav-toggle'),
      play: r('.opening-play'),
      email: r('.opening-email'),
      stickyContentRight: st ? st.getBoundingClientRect().right - parseFloat(getComputedStyle(st).paddingRight) : null,
      stickyScroll: st ? [st.clientWidth, st.scrollWidth] : null,
    }
  })()`)
  console.log(width + 'x' + height, JSON.stringify(info))
  const rightEdge = await send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 90,
    clip: { x: width - 200, y: 0, width: 200, height, scale: 1 },
  })
  writeFileSync(`qa/final/sbr-${width}.jpg`, Buffer.from(rightEdge.data, 'base64'))
}
ws.close()
chrome.kill()
