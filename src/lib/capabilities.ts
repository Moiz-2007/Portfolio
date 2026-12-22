/* Runtime capability probes, cached so repeated component mounts never
   re-create a WebGL context just to ask whether WebGL exists. */

let webglSupport: boolean | null = null

export function hasWebGL(): boolean {
  if (webglSupport !== null) return webglSupport
  if (typeof window === 'undefined') return false
  try {
    const probe = document.createElement('canvas')
    const gl =
      probe.getContext('webgl2') ||
      probe.getContext('webgl') ||
      probe.getContext('experimental-webgl')
    webglSupport = Boolean(gl)
    // Release the probe context so it does not count against the
    // browser's live-context budget.
    if (gl && 'getExtension' in gl) {
      const lose = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')
      lose?.loseContext()
    }
  } catch {
    webglSupport = false
  }
  return webglSupport
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function isCompactViewport(): boolean {
  if (typeof window === 'undefined') return false
  return window.innerWidth < 768
}

/* A cheap, honest signal for lowering particle density — not a benchmark. */
export function prefersLighterRendering(): boolean {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { deviceMemory?: number }
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4
  return isCompactViewport() || lowMemory
}
