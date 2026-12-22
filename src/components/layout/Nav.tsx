import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { CHAPTERS, PROFILE } from '../../data/portfolio'
import { lockScroll, scrollToTarget, unlockScroll } from '../../animations'
import { useMagnetic } from '../../lib/useMagnetic'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const ctaRef = useMagnetic<HTMLAnchorElement>(0.2, 6)

  useEffect(() => {
    /* Stay light over the dark opening, then take the paper rail as it dissolves. */
    const onScroll = () => {
      const opening = document.getElementById('top')
      const threshold = opening
        ? Math.max(120, (opening.offsetHeight - window.innerHeight) * 0.86)
        : Math.max(120, window.innerHeight * 0.7)
      setScrolled(window.scrollY > threshold)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      unlockScroll()
    }
  }, [open])

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    if (open) {
      /* Release the drawer's scroll lock before asking Lenis to move. */
      setOpen(false)
      unlockScroll()
    }
    requestAnimationFrame(() => scrollToTarget(`#${id}`, id === 'top' ? 0 : -64))
  }

  return (
    <>
      <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
        <a href="#top" className="nav-brand" onClick={(event) => go(event, 'top')}>
          <span className="nav-brand-mark">AM</span>
          <span className="nav-brand-name">{PROFILE.name}</span>
        </a>

        <nav className="nav-links" aria-label="Chapters">
          {CHAPTERS.map((chapter) => (
            <a key={chapter.id} href={`#${chapter.id}`} onClick={(event) => go(event, chapter.id)}>
              <span>{chapter.label}</span>
            </a>
          ))}
        </nav>

        <div className="nav-tail">
          <span className="nav-readout" data-chapter-readout>
            00 / SHOWREEL
          </span>
          <a href={`mailto:${PROFILE.email}`} className="nav-cta magnetic" ref={ctaRef}>
            <span>Let&rsquo;s talk</span>
            <ArrowUpRight size={13} strokeWidth={1.8} />
          </a>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <div className={`drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <div className="drawer-inner">
          <span className="drawer-eyebrow">NAVIGATION</span>
          {CHAPTERS.map((chapter) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              tabIndex={open ? 0 : -1}
              onClick={(event) => go(event, chapter.id)}
            >
              <span className="drawer-label">{chapter.label}</span>
            </a>
          ))}
          <div className="drawer-foot">
            <a href={`mailto:${PROFILE.email}`} tabIndex={open ? 0 : -1}>
              {PROFILE.email}
            </a>
            <div className="drawer-socials">
              <a href={PROFILE.github} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
                GitHub
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
