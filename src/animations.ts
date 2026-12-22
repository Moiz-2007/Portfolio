import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null
let scrollLocked = false

export function getLenis(): Lenis | null {
  return lenisInstance
}

export function scrollToTarget(target: string | HTMLElement, offset = -70): void {
  if (lenisInstance && !scrollLocked) {
    lenisInstance.scrollTo(target, { offset, duration: 1.15 })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* Scroll is locked for the finite construction sequence only. */
export function lockScroll(): void {
  if (scrollLocked) return
  scrollLocked = true
  document.body.classList.add('scroll-locked')
  lenisInstance?.stop()
}

export function unlockScroll(): void {
  if (!scrollLocked) return
  scrollLocked = false
  document.body.classList.remove('scroll-locked')
  lenisInstance?.start()
  requestAnimationFrame(() => ScrollTrigger.refresh())
}

type Killable = { kill: () => void }

/* ───────────────────────────────────────────────────────────────
   ONE CLOCK: Lenis is driven by gsap.ticker, ScrollTrigger reads
   Lenis scroll. No competing requestAnimationFrame loop exists.
   ─────────────────────────────────────────────────────────────── */
export function setupMotionSystem(): () => void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const tweens: Killable[] = []
  let tickerFn: ((time: number) => void) | null = null
  let refreshFrame = 0
  let disposed = false

  if (!reduced) {
    try {
      lenisInstance = new Lenis({
        autoRaf: false,
        duration: 1.1,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
      })
      /* Another layer may already hold the scroll lock before Lenis exists. */
      if (scrollLocked) lenisInstance.stop()
      lenisInstance.on('scroll', ScrollTrigger.update)
      tickerFn = (time: number) => lenisInstance?.raf(time * 1000)
      gsap.ticker.add(tickerFn)
      gsap.ticker.lagSmoothing(0)
    } catch (error) {
      console.warn('[motion] Lenis unavailable, falling back to native scroll.', error)
      lenisInstance = null
    }
  }

  ScrollTrigger.config({ ignoreMobileResize: true })

  /* ── Progress rail ─────────────────────────────────────────── */
  const progressBar = document.querySelector<HTMLElement>('.scroll-progress-bar')
  if (progressBar) {
    tweens.push(
      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          progressBar.style.transform = `scaleX(${self.progress})`
        },
      })
    )
  }

  /* ── Section chapter marker ────────────────────────────────── */
  const chapterReadout = document.querySelector<HTMLElement>('[data-chapter-readout]')
  if (chapterReadout) {
    document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((section) => {
      tweens.push(
        ScrollTrigger.create({
          trigger: section,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (!self.isActive) return
            const label = section.dataset.chapter ?? ''
            const index = section.dataset.chapterIndex ?? ''
            chapterReadout.textContent = index ? `${index} / ${label}` : label
          },
        })
      )
    })
  }

  /* ── Motion choreography ───────────────────────────────────── */
  const mm = gsap.matchMedia()

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    /* Masked line reveals for editorial headlines */
    gsap.utils.toArray<HTMLElement>('[data-line]').forEach((line) => {
      const inner = line.firstElementChild as HTMLElement | null
      if (!inner) return
      tweens.push(
        gsap.from(inner, {
          yPercent: 108,
          duration: 1.05,
          ease: 'power4.out',
          scrollTrigger: { trigger: line, start: 'top 94%', once: true },
        })
      )
    })

    /* Generic content reveals, with optional stagger group */
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
      const group = el.dataset.revealGroup
      const delay = Number(el.dataset.revealDelay ?? 0)
      const siblings = group
        ? Array.from(document.querySelectorAll<HTMLElement>(`[data-reveal-group="${group}"]`))
        : []
      const order = siblings.indexOf(el)
      tweens.push(
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.85,
          delay: delay + (order > 0 ? order * 0.06 : 0),
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: el, start: 'top 93%', once: true },
        })
      )
    })

    /* Layered scroll parallax, driven by one scrubbed trigger per element */
    gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
      const strength = Number(el.dataset.parallax ?? 0.12)
      tweens.push(
        gsap.fromTo(
          el,
          { y: 90 * strength },
          {
            y: -90 * strength,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        )
      )
    })

    /* Featured project visuals settle as the text column scrolls past */
    gsap.utils.toArray<HTMLElement>('[data-project-visual]').forEach((el) => {
      tweens.push(
        gsap.fromTo(
          el,
          { scale: 0.94, opacity: 0.65 },
          {
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              end: 'top 45%',
              scrub: 0.6,
            },
          }
        )
      )
    })

    /* Research waveform draws itself as the section enters */
    const waveform = document.querySelector<SVGPathElement>('[data-waveform]')
    if (waveform) {
      const length = waveform.getTotalLength()
      gsap.set(waveform, { strokeDasharray: length, strokeDashoffset: length })
      tweens.push(
        gsap.to(waveform, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-research]',
            start: 'top 80%',
            end: 'bottom 40%',
            scrub: 0.5,
          },
        })
      )
    }
  })

  /* ── Initial layout pass ───────────────────────────────────── */
  const initFrame = requestAnimationFrame(() => {
    ScrollTrigger.refresh()
  })

  /* Webfonts reflow measured content after first paint */
  if (typeof document.fonts?.ready?.then === 'function') {
    document.fonts.ready
      .then(() => {
        if (!disposed) ScrollTrigger.refresh()
      })
      .catch(() => {})
  }

  /* Coalesced resize → at most one refresh per frame */
  const handleResize = () => {
    if (refreshFrame) return
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = 0
      if (!disposed) ScrollTrigger.refresh()
    })
  }
  window.addEventListener('resize', handleResize)

  return () => {
    disposed = true
    cancelAnimationFrame(initFrame)
    if (refreshFrame) cancelAnimationFrame(refreshFrame)
    window.removeEventListener('resize', handleResize)

    mm.revert()
    tweens.forEach((tween) => tween.kill())

    if (tickerFn) {
      gsap.ticker.remove(tickerFn)
      tickerFn = null
    }
    gsap.ticker.lagSmoothing(500, 33)

    if (lenisInstance) {
      try {
        lenisInstance.destroy()
      } catch {
        /* already torn down */
      }
      lenisInstance = null
    }
    scrollLocked = false
    document.body.classList.remove('scroll-locked')
  }
}
