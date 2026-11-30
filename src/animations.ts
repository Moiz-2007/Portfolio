import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type CleanupFn = () => void
type Killable = { kill: () => void }

let lenisInstance: Lenis | null = null

export function getLenis(): Lenis | null {
  return lenisInstance
}

export function scrollToTarget(target: string | HTMLElement, offset: number = -70): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, { offset, duration: 1.1 })
  } else {
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }
}

export function setupMotionSystem(): CleanupFn {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /* Only the tweens/triggers this function creates are tracked, so cleanup can
     never destroy a trigger owned by some other component. */
  const tweens: Killable[] = []
  const triggers: Killable[] = []
  let tickerFn: ((time: number) => void) | null = null

  // 1. Initialize Lenis with autoRaf disabled (GSAP controls the clock)
  if (!prefersReduced) {
    try {
      lenisInstance = new Lenis({
        autoRaf: false, // Prevents competing requestAnimationFrame loops
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
      })

      // Perfect GSAP ticker sync
      lenisInstance.on('scroll', ScrollTrigger.update)

      tickerFn = (time: number) => {
        lenisInstance?.raf(time * 1000)
      }
      gsap.ticker.add(tickerFn)
      gsap.ticker.lagSmoothing(0)
    } catch (err) {
      console.warn('[motion] Lenis init failed:', err)
    }
  }

  // Mobile URL-bar resizes fire continuously while scrolling; letting
  // ScrollTrigger ignore them avoids a refresh storm mid-gesture.
  ScrollTrigger.config({ ignoreMobileResize: true })

  // 2. Global smooth anchor navigation
  const handleAnchorClick = (e: MouseEvent) => {
    const target = (e.target as HTMLElement).closest('a')
    if (!target) return
    const href = target.getAttribute('href')
    if (href && href.startsWith('#') && href.length > 1) {
      const destination = document.querySelector(href)
      if (destination) {
        e.preventDefault()
        scrollToTarget(href)
      }
    }
  }
  document.addEventListener('click', handleAnchorClick)

  // 3. Coalesced refresh: many resize events collapse into one per frame.
  let refreshFrame = 0
  const scheduleRefresh = () => {
    if (refreshFrame) return
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = 0
      ScrollTrigger.refresh()
    })
  }

  // 4. Setup ScrollTrigger animations once layout has settled after commit.
  const initFrame = requestAnimationFrame(() => {
    try {
      initScrollTriggers(prefersReduced, tweens, triggers)
    } catch (err) {
      console.warn('[motion] ScrollTrigger init error:', err)
    }
    ScrollTrigger.refresh()
  })

  // 5. Webfonts land after first paint and reflow measured elements, so any
  //    trigger created before that has stale start/end positions.
  let disposed = false
  if (typeof document.fonts?.ready?.then === 'function') {
    document.fonts.ready
      .then(() => {
        if (!disposed) ScrollTrigger.refresh()
      })
      .catch(() => {})
  }

  const handleResize = () => scheduleRefresh()
  window.addEventListener('resize', handleResize)

  // Cleanup handler
  return () => {
    disposed = true
    cancelAnimationFrame(initFrame)
    if (refreshFrame) cancelAnimationFrame(refreshFrame)
    window.removeEventListener('resize', handleResize)
    document.removeEventListener('click', handleAnchorClick)

    tweens.forEach(tween => tween.kill())
    triggers.forEach(trigger => trigger.kill())

    if (tickerFn) {
      gsap.ticker.remove(tickerFn)
      tickerFn = null
    }
    gsap.ticker.lagSmoothing(500, 33) // restore GSAP's defaults

    if (lenisInstance) {
      try {
        lenisInstance.destroy()
      } catch (_) {}
      lenisInstance = null
    }
  }
}

function initScrollTriggers(
  prefersReduced: boolean,
  tweens: Killable[],
  triggers: Killable[]
) {
  const track = (tween: Killable) => {
    tweens.push(tween)
    const scrollTrigger = (tween as unknown as { scrollTrigger?: Killable }).scrollTrigger
    if (scrollTrigger) triggers.push(scrollTrigger)
  }

  // Scroll progress indicator
  const progressBar = document.querySelector('.scroll-progress-bar') as HTMLElement | null
  if (progressBar) {
    triggers.push(
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          progressBar.style.transform = `scaleX(${self.progress})`
        },
      })
    )
  }

  if (prefersReduced) return

  // Section title line reveals
  document.querySelectorAll('.section-head-reveal').forEach(el => {
    track(gsap.from(el, {
      y: 20,
      opacity: 0.6,
      duration: 0.7,
      ease: 'power2.out',
      clearProps: 'all',
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        once: true,
      },
    }))
  })

  // Independent Project Cards entrance: uses clearProps: 'all' so CSS hover is 100% unimpeded
  document.querySelectorAll('.project-card').forEach((card, i) => {
    track(gsap.from(card, {
      y: 35,
      opacity: 0.4,
      duration: 0.75,
      delay: i * 0.08,
      ease: 'power3.out',
      clearProps: 'all',
      scrollTrigger: {
        trigger: card,
        start: 'top 92%',
        once: true,
      },
    }))
  })

  // Collaborative Cards entrance
  document.querySelectorAll('.collab-card').forEach((card, i) => {
    track(gsap.from(card, {
      y: 25,
      opacity: 0.5,
      duration: 0.6,
      delay: (i % 2) * 0.08,
      ease: 'power2.out',
      clearProps: 'all',
      scrollTrigger: {
        trigger: card,
        start: 'top 92%',
        once: true,
      },
    }))
  })

  // Research Cards entrance
  document.querySelectorAll('.research-card').forEach((card, i) => {
    track(gsap.from(card, {
      y: 25,
      opacity: 0.5,
      duration: 0.6,
      delay: i * 0.08,
      ease: 'power2.out',
      clearProps: 'all',
      scrollTrigger: {
        trigger: card,
        start: 'top 92%',
        once: true,
      },
    }))
  })

  // Toolkit Rows
  document.querySelectorAll('.toolkit-row').forEach(row => {
    track(gsap.from(row, {
      x: -12,
      opacity: 0.6,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'all',
      scrollTrigger: {
        trigger: row,
        start: 'top 92%',
        once: true,
      },
    }))
  })

  // Contact Parallax Monogram
  const bgText = document.querySelector('.contact-bg-text')
  if (bgText) {
    track(gsap.to(bgText, {
      y: -50,
      ease: 'none',
      scrollTrigger: {
        trigger: '.contact-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.5,
      },
    }))
  }
}
