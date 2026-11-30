import { Component, Suspense, lazy, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import HeroFallback from './HeroFallback'

const HeroScene = lazy(() => import('./HeroScene'))

/* ── WebGL capability probe (cached: one throwaway context for the whole session) ── */
let webglSupport: boolean | null = null

function hasWebGL(): boolean {
  if (webglSupport !== null) return webglSupport
  try {
    const probe = document.createElement('canvas')
    webglSupport = Boolean(probe.getContext('webgl2') ?? probe.getContext('webgl'))
  } catch {
    webglSupport = false
  }
  return webglSupport
}

/**
 * Decide once whether the 3D hero should exist at all. Visitors who ask for
 * reduced motion, are on a save-data connection, or have no WebGL get the static
 * backdrop and pay zero GPU/three.js cost.
 */
function shouldRenderScene(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  if (connection?.saveData) return false
  return hasWebGL()
}

/* ── Error boundary: a broken shader/context must not blank the hero ── */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('[hero] 3D scene failed, using static backdrop:', error)
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function HeroCanvas() {
  const [mounted, setMounted] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!shouldRenderScene()) return

    let cancelled = false
    let idleHandle: number | undefined
    let timer: number | undefined

    const activate = () => {
      if (!cancelled) setMounted(true)
    }

    // Let the hero headline paint first: the 3D chunk must never compete with LCP.
    const idle = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (handle: number) => void
    }

    if (typeof idle.requestIdleCallback === 'function') {
      idleHandle = idle.requestIdleCallback(activate, { timeout: 1500 })
    } else {
      timer = window.setTimeout(activate, 300)
    }

    return () => {
      cancelled = true
      if (idleHandle !== undefined && typeof idle.cancelIdleCallback === 'function') {
        idle.cancelIdleCallback(idleHandle)
      }
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [])

  if (!mounted || failed) return <HeroFallback />

  return (
    <SceneBoundary onError={() => setFailed(true)}>
      <Suspense fallback={<HeroFallback />}>
        <HeroScene onUnavailable={() => setFailed(true)} />
      </Suspense>
    </SceneBoundary>
  )
}
