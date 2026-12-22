import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail } from 'lucide-react'
import { PROFILE } from '../data/portfolio'
import ContactLattice from '../components/ContactLattice'
import { useMagnetic } from '../lib/useMagnetic'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)
  const ctaRef = useMagnetic<HTMLAnchorElement>(0.16, 8)

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
    } catch {
      /* Clipboard API can be blocked; fall back to a hidden selection. */
      const field = document.createElement('textarea')
      field.value = PROFILE.email
      field.setAttribute('readonly', '')
      field.style.position = 'fixed'
      field.style.opacity = '0'
      document.body.appendChild(field)
      field.select()
      try {
        document.execCommand('copy')
      } catch {
        /* Copy is unavailable in this browser. */
      }
      document.body.removeChild(field)
    }

    setCopied(true)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <section className="chapter contact" id="contact" data-chapter="Contact" data-chapter-index="06">
      <div className="contact-wash" aria-hidden="true" />
      <ContactLattice />

      <div className="wrap contact-inner">
        <div className="contact-top">
          <div className="chapter-label" data-reveal>
            <span>06</span>
            <span className="chapter-label-line" />
            <span>Contact</span>
          </div>
          <span className="contact-availability" data-reveal>
            <span className="contact-live" aria-hidden="true" />
            Available for 2026 — internships and collaborations
          </span>
        </div>

        <div className="contact-main">
          <div className="contact-lead">
            <span className="contact-eyebrow" data-reveal>
              Final transmission / Abdul Moiz
            </span>
            <h2 className="contact-title">
              <span className="mask" data-line>
                <span>Let&rsquo;s build</span>
              </span>
              <span className="mask" data-line>
                <span>
                  something <em>meaningful.</em>
                </span>
              </span>
            </h2>

            <p className="contact-note" data-reveal>
              Open to software engineering internships, technical collaborations and ambitious
              engineering projects.
            </p>

            <a className="contact-cta magnetic" href={`mailto:${PROFILE.email}`} ref={ctaRef} data-reveal>
              <span>Get in touch</span>
              <ArrowUpRight size={18} />
            </a>
          </div>

          <div className="contact-object" aria-hidden="true" />
        </div>

        <div className="contact-links" data-reveal>
          <a href={`mailto:${PROFILE.email}`}>
            <Mail size={17} />
            <span className="contact-link-copy">
              <b>Email</b>
              <em>{PROFILE.email}</em>
            </span>
            <ArrowUpRight size={15} className="contact-link-arrow" />
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
            <Linkedin size={17} />
            <span className="contact-link-copy">
              <b>LinkedIn</b>
              <em>Professional profile</em>
            </span>
            <ArrowUpRight size={15} className="contact-link-arrow" />
          </a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">
            <Github size={17} />
            <span className="contact-link-copy">
              <b>GitHub</b>
              <em>Code and projects</em>
            </span>
            <ArrowUpRight size={15} className="contact-link-arrow" />
          </a>
        </div>

        <div className="contact-base" data-reveal>
          <span className="contact-base-note">VIT Vellore, India · 11.49° N 76.71° E</span>
          <button
            type="button"
            className={`contact-copy${copied ? ' is-copied' : ''}`}
            onClick={copyEmail}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? 'Email copied' : 'Copy email'}</span>
          </button>
          <span className="contact-copy-status" role="status" aria-live="polite">
            {copied ? 'Email address copied to clipboard.' : ''}
          </span>
        </div>
      </div>
    </section>
  )
}
