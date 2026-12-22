import { useLayoutEffect, useRef, useState } from 'react'
import { Activity, Clock, Footprints, ShieldAlert } from 'lucide-react'

/* Preserves the original pace: 2% of the cycle every 120ms. */
const CYCLE_PERCENT_PER_MS = 2 / 120

function getPhaseName(progress: number) {
  if (progress < 15) return 'INITIAL CONTACT (HEEL STRIKE)'
  if (progress < 40) return 'MID-STANCE (WEIGHT BEARING)'
  if (progress < 60) return 'TERMINAL STANCE (HEEL OFF)'
  if (progress < 75) return 'PRE-SWING (TOE OFF)'
  return 'MID & TERMINAL SWING'
}

/*
 * Gait cycle instrument.
 *
 * The playhead is written straight to the DOM by a single rAF loop that
 * pauses off-screen and when the tab is hidden — no React re-render per
 * frame. Channel selection is normal React state.
 *
 * The waveform is a schematic of the stance/swing cycle, not measured
 * patient data, and is labelled as such.
 */
export default function GaitVisual() {
  const [selectedChannel, setSelectedChannel] = useState<'all' | 'hip' | 'knee'>('all')

  const rootRef = useRef<HTMLDivElement>(null)
  const playheadRef = useRef<SVGLineElement>(null)
  const dotRef = useRef<SVGCircleElement>(null)
  const phaseLabelRef = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const draw = (progress: number) => {
      const x = (progress / 100) * 600
      playheadRef.current?.setAttribute('x1', x.toFixed(2))
      playheadRef.current?.setAttribute('x2', x.toFixed(2))
      dotRef.current?.setAttribute('cx', x.toFixed(2))
      if (phaseLabelRef.current) {
        phaseLabelRef.current.textContent = `${Math.round(progress)}% · ${getPhaseName(progress)}`
      }
    }

    draw(0)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const host = rootRef.current
    if (!host) return

    let raf = 0
    let last = 0
    let progress = 0
    let onScreen = false

    const tick = (now: number) => {
      if (!last) last = now
      const dt = Math.min(now - last, 100)
      last = now
      progress = (progress + dt * CYCLE_PERCENT_PER_MS) % 100
      draw(progress)
      raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (raf) return
      last = 0
      raf = requestAnimationFrame(tick)
    }

    const stop = () => {
      if (!raf) return
      cancelAnimationFrame(raf)
      raf = 0
    }

    const sync = () => {
      if (onScreen && !document.hidden) start()
      else stop()
    }

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    }, { threshold: 0 })
    observer.observe(host)

    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      stop()
    }
  }, [])

  return (
    <div className="gait-vis-root" ref={rootRef}>
      <div className="gait-vis-grid" />

      <div className="gait-vis-hud">
        <div className="hud-metric">
          <Footprints size={11} style={{ color: 'var(--sage)', display: 'inline', marginRight: 4 }} />
          <span className="hud-tag">MODALITY</span>
          <span className="hud-val">KINEMATIC GAIT CYCLE</span>
        </div>
        <div className="hud-metric">
          <Activity size={11} style={{ color: 'var(--lime)', display: 'inline', marginRight: 4 }} />
          <span className="hud-tag">CHANNELS</span>
          <span className="hud-val" style={{ color: 'var(--lime)' }}>HIP · KNEE</span>
        </div>
        <div className="hud-metric">
          <span className="hud-tag">CYCLE SPLIT</span>
          <span className="hud-val" style={{ color: 'var(--sage)' }}>STANCE 60% · SWING 40%</span>
        </div>
      </div>

      <div className="gait-canvas-area">
        <svg className="gait-waveform-svg" viewBox="0 0 600 220" preserveAspectRatio="none" aria-label="Schematic gait waveform with stance and swing phases">
          <defs>
            <linearGradient id="gaitGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF9A7F" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#FF6A4D" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FF9A7F" stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id="gaitGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFB39F" stopOpacity="0.3" />
              <stop offset="60%" stopColor="#FF8A6A" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#FFB39F" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          <line x1="0" y1="50" x2="600" y2="50" stroke="rgba(240,239,231,0.06)" strokeWidth="1" />
          <line x1="0" y1="110" x2="600" y2="110" stroke="rgba(240,239,231,0.09)" strokeWidth="1" strokeDasharray="4 4" />
          <line x1="0" y1="170" x2="600" y2="170" stroke="rgba(240,239,231,0.06)" strokeWidth="1" />

          <line x1="0" y1="20" x2="0" y2="200" stroke="rgba(184,195,154,0.2)" strokeWidth="1" />
          <line x1="360" y1="20" x2="360" y2="200" stroke="rgba(215,255,114,0.3)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="600" y1="20" x2="600" y2="200" stroke="rgba(184,195,154,0.2)" strokeWidth="1" />

          {(selectedChannel === 'all' || selectedChannel === 'hip') && (
            <path
              d="M 0 110 C 60 40, 150 60, 240 120 C 330 180, 420 150, 510 80 C 560 50, 580 90, 600 110"
              fill="none"
              stroke="url(#gaitGrad1)"
              strokeWidth="2.2"
            />
          )}

          {(selectedChannel === 'all' || selectedChannel === 'knee') && (
            <path
              d="M 0 130 C 50 140, 100 80, 180 85 C 260 90, 360 170, 440 160 C 520 150, 560 100, 600 130"
              fill="none"
              stroke="url(#gaitGrad2)"
              strokeWidth="1.8"
              strokeDasharray="4 2"
            />
          )}

          <line ref={playheadRef} y1="10" y2="210" stroke="#FF6A4D" strokeWidth="1.5" strokeOpacity="0.9" />
          <circle ref={dotRef} cy="110" r="3.5" fill="#FF6A4D" style={{ filter: 'drop-shadow(0 0 6px rgba(255,106,77,0.9))' }} />

          <text x="10" y="30" fill="var(--mist)" fontSize="10" fontFamily="var(--font-mono)">
            STANCE PHASE (60%)
          </text>
          <text x="370" y="30" fill="var(--lime)" fontSize="10" fontFamily="var(--font-mono)">
            SWING PHASE (40%)
          </text>
        </svg>
      </div>

      <div className="gait-control-strip">
        <div className="dock-phase-indicator">
          <Clock size={11} style={{ color: 'var(--lime)' }} />
          <span>
            CYCLE: <span ref={phaseLabelRef}>0% · INITIAL CONTACT (HEEL STRIKE)</span>
          </span>
        </div>
        <div className="gait-channel-selector" role="group" aria-label="Waveform channel">
          <button
            type="button"
            className={`ch-btn ${selectedChannel === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedChannel('all')}
            aria-pressed={selectedChannel === 'all'}
          >
            COMBINED
          </button>
          <button
            type="button"
            className={`ch-btn ${selectedChannel === 'hip' ? 'active' : ''}`}
            onClick={() => setSelectedChannel('hip')}
            aria-pressed={selectedChannel === 'hip'}
          >
            HIP
          </button>
          <button
            type="button"
            className={`ch-btn ${selectedChannel === 'knee' ? 'active' : ''}`}
            onClick={() => setSelectedChannel('knee')}
            aria-pressed={selectedChannel === 'knee'}
          >
            KNEE
          </button>
        </div>
      </div>

      <div className="gait-vis-dock">
        <div className="dock-left">
          <div className="dock-metrics-row">
            <span className="dock-tag">Channels: <b>sagittal hip · knee flexion</b></span>
            <span className="dock-tag">Built with: <b>Python · Streamlit</b></span>
          </div>
        </div>
        <div className="dock-right">
          <div className="upcoming-chip">
            <ShieldAlert size={11} style={{ color: '#c2874a' }} />
            <span>NO PUBLIC REPO</span>
          </div>
        </div>
      </div>
    </div>
  )
}
