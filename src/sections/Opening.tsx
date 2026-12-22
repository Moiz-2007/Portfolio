import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { ArrowDown, ArrowUpRight, Play } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data/portfolio'
import { scrollToTarget } from '../animations'
import { hasWebGL, prefersLighterRendering, prefersReducedMotion } from '../lib/capabilities'
import { useMagnetic } from '../lib/useMagnetic'
import ShowreelModal from '../components/ShowreelModal'

gsap.registerPlugin(ScrollTrigger)

/*
 * Immersive opening.
 *
 * One full-viewport stage with a lazy-loaded Three.js scene, pinned for a
 * short scroll pass: the camera pushes through the fin wall, the overlay
 * lifts away, then the dark stage dissolves into the paper grid so the
 * studio introduction scrolls in without a seam.
 *
 * Reduced motion, missing WebGL or very low memory get the static art
 * underneath with no canvas and no pin. The page is never blocked.
 */

const OpeningScene = lazy(() => import('../components/opening/OpeningScene'))

function decideMode(): 'webgl' | 'static' {
  if (typeof window === 'undefined') return 'static'
  if (prefersReducedMotion() || !hasWebGL()) return 'static'
  const nav = navigator as Navigator & { deviceMemory?: number }
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 1.5) return 'static'
  return 'webgl'
}

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onFail()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Opening() {
  const [reduced] = useState(() => prefersReducedMotion())
  const [mode] = useState<'webgl' | 'static'>(() => decideMode())
  const [lite] = useState(() => prefersLighterRendering())
  const [failed, setFailed] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [inView, setInView] = useState(true)
  const [hidden, setHidden] = useState(false)
  const [covered, setCovered] = useState(false)
  const [open, setOpen] = useState(false)

  const sectionRef = useRef<HTMLElement>(null)
  const pointerRef = useRef({ x: 0, y: 0 })
  const scrollRef = useRef(0)
  const playRef = useMagnetic<HTMLButtonElement>(0.14, 7)

  const showScene = mode === 'webgl' && !failed

  /* Pointer position in [-1, 1], shared with the 3D scene by ref. */
  useEffect(() => {
    if (!showScene || reduced) return
    const onMove = (event: PointerEvent) => {
      pointerRef.current.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      pointerRef.current.y = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1)
    }
    const onLeave = () => {
      pointerRef.current.x = 0
      pointerRef.current.y = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('blur', onLeave)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', onLeave)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [showScene, reduced])

  /* Scroll progress for the scene camera, and when the stage is fully covered. */
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const update = () => {
      if (reduced) {
        scrollRef.current = 0
        return
      }
      const distance = Math.max(1, section.offsetHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / distance))
      scrollRef.current = progress
      const nextCovered = progress > 0.985
      setCovered((value) => (value === nextCovered ? value : nextCovered))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [reduced])

  /* Pause the render loop offscreen or in a hidden tab. */
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '80px' }
    )
    observer.observe(section)
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  /* Choreography: entrance timeline, then a scrubbed exit across the pin. */
  useLayoutEffect(() => {
    if (reduced) return
    const section = sectionRef.current
    if (!section) return

    let started = false
    let disposed = false
    let startTimer = 0

    const ctx = gsap.context(() => {
      gsap.set('.opening-kicker, .opening-sub, .opening-play, .opening-foot > *', { opacity: 0 })
      gsap.set('.opening-line > span', { yPercent: 115 })

      const runEntrance = () => {
        if (started || disposed) return
        started = true
        gsap
          .timeline({ defaults: { ease: 'power4.out' } })
          .to('.opening-kicker', { y: 0, opacity: 1, duration: 0.9 }, 0.05)
          .to('.opening-line > span', { yPercent: 0, duration: 1.25, stagger: 0.085 }, 0.1)
          .to('.opening-sub', { y: 0, opacity: 1, duration: 1, clearProps: 'transform,opacity' }, 0.55)
          .fromTo(
            '.opening-play',
            { scale: 0.84, y: 0 },
            { scale: 1, y: 0, opacity: 1, duration: 1.1, clearProps: 'transform,opacity' },
            0.5
          )
          .to(
            '.opening-foot > *',
            { y: 0, opacity: 1, duration: 0.9, stagger: 0.07, clearProps: 'transform,opacity' },
            0.7
          )
      }

      startTimer = window.setTimeout(runEntrance, 420)
      if (document.fonts?.ready?.then) {
        document.fonts.ready
          .then(() => {
            if (!disposed) runEntrance()
          })
          .catch(() => {
            if (!disposed) runEntrance()
          })
      }

      gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        })
        .to('.opening-content', { yPercent: -7, opacity: 0, duration: 0.4, ease: 'power1.in' }, 0.04)
        .to('.opening-foot', { y: 14, opacity: 0, duration: 0.4, ease: 'power1.in' }, 0.04)
        .to('.opening-shade', { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 0.6)
        .to('.opening-scene', { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 0.6)
        .to('.opening-bg', { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 0.6)
    }, section)

    return () => {
      disposed = true
      window.clearTimeout(startTimer)
      ctx.revert()
    }
  }, [reduced])

  const handleSceneReady = useCallback(() => setSceneReady(true), [])
  const handleSceneFail = useCallback(() => setFailed(true), [])
  const active = showScene && inView && !hidden && !covered

  return (
    <>
      <section
        ref={sectionRef}
        className={`opening${reduced ? ' is-static' : ''}`}
        id="top"
        data-chapter="Showreel"
        data-chapter-index="00"
      >
        <div className="opening-sticky">
          <div className="opening-veil" aria-hidden="true" />
          <div className="opening-bg" aria-hidden="true" />

          {showScene && (
            <div className={`opening-scene${sceneReady ? ' is-ready' : ''}`} aria-hidden="true">
              <SceneBoundary onFail={handleSceneFail}>
                <Suspense fallback={null}>
                  <OpeningScene
                    lite={lite}
                    active={active}
                    pointer={pointerRef}
                    scroll={scrollRef}
                    onReady={handleSceneReady}
                    onFail={handleSceneFail}
                  />
                </Suspense>
              </SceneBoundary>
            </div>
          )}

          <div className="opening-shade" aria-hidden="true" />

          <div className="opening-content">
            <div className="opening-copy">
              <p className="opening-kicker">Computer Science · VIT Vellore</p>
              <h1 className="opening-title" aria-label="Abdul Moiz">
                <span className="opening-line" aria-hidden="true">
                  <span>ABDUL</span>
                </span>
                <span className="opening-line" aria-hidden="true">
                  <span>MOIZ</span>
                </span>
              </h1>
              <p className="opening-sub">
                Software, systems and interactive experiences, built from data model to interface.
              </p>
            </div>

            <button
              type="button"
              ref={playRef}
              className="opening-play magnetic"
              onClick={() => setOpen(true)}
              aria-label="Play the 2026 showreel"
              aria-haspopup="dialog"
            >
              <span className="opening-play-ring" aria-hidden="true">
                <svg viewBox="0 0 132 132">
                  <defs>
                    <path
                      id="openingCirclePath"
                      d="M66,66 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"
                    />
                  </defs>
                  <text textLength="326.7" lengthAdjust="spacingAndGlyphs">
                    <textPath href="#openingCirclePath">
                      PLAY SHOWREEL · 2026 · SELECTED SYSTEMS ·
                    </textPath>
                  </text>
                </svg>
              </span>
              <span className="opening-play-core">
                <Play size={20} fill="currentColor" strokeWidth={0} />
              </span>
            </button>
          </div>

          <div className="opening-foot">
            <span className="opening-availability">
              <span className="opening-live" /> Open to software engineering internships and
              technical collaborations — 2026
            </span>
            <button
              type="button"
              className="opening-scroll"
              onClick={() => scrollToTarget('#studio', 0)}
            >
              Scroll to explore <ArrowDown size={12} />
            </button>
            <span className="opening-email-wrap">
              <a className="opening-email" href={`mailto:${PROFILE.email}`}>
                {PROFILE.email} <ArrowUpRight size={11} />
              </a>
            </span>
          </div>
        </div>
      </section>

      <ShowreelModal open={open} onClose={() => setOpen(false)} />
    </>
  )
}
