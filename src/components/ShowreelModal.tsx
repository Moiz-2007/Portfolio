import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'
import Modal from './Modal'

/*
 * Showreel player. Fully independent from the opening section: it lives in a
 * portal on document.body, locks the page and takes focus while open, and
 * restores focus to the control that opened it.
 */

type Scene = {
  id: 'fleet' | 'records' | 'motion' | 'coast'
  index: string
  title: string
  note: string
  meta: string
}

const SCENES: Scene[] = [
  {
    id: 'fleet',
    index: '01',
    title: 'Fleet behaviour',
    note: 'Zone-level demand and supply, modelled as a repositioning problem across a service network.',
    meta: 'RideBalance / simulation',
  },
  {
    id: 'records',
    index: '02',
    title: 'Structured records',
    note: 'Relationships, registrations and query paths held inside a relational system.',
    meta: 'Alumni Meet / database',
  },
  {
    id: 'motion',
    index: '03',
    title: 'Measured motion',
    note: 'A gait cycle read as kinematic channels across stance and swing.',
    meta: 'Gait Analysis / data',
  },
  {
    id: 'coast',
    index: '04',
    title: 'Open questions',
    note: 'A hybrid breakwater and wave energy converter, studied with physics-informed neural networks.',
    meta: 'Research / in progress',
  },
]

function SceneArt({ kind }: { kind: Scene['id'] }) {
  if (kind === 'fleet') {
    return (
      <svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Diagram of a zone-level fleet network">
        <defs>
          <pattern id="sceneFleetGrid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M56 0H0V56" fill="none" stroke="rgba(201,189,235,0.18)" strokeWidth="1" />
          </pattern>
          <linearGradient id="sceneFleetRoute" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c9bdeb" />
            <stop offset="100%" stopColor="#ff7a2f" />
          </linearGradient>
        </defs>
        <rect width="900" height="560" fill="#0b1470" />
        <rect width="900" height="560" fill="url(#sceneFleetGrid)" />
        <g fill="none" stroke="url(#sceneFleetRoute)" strokeWidth="1.4" strokeDasharray="5 5">
          <path d="M170 400 Q300 210 430 270 T700 150" />
          <path d="M250 460 Q390 380 560 420 T790 330" />
          <path d="M430 270 Q510 350 560 420" strokeDasharray="2 4" />
        </g>
        <g>
          <circle cx="170" cy="400" r="9" fill="#ff7a2f" />
          <circle cx="430" cy="270" r="9" fill="#c9bdeb" />
          <circle cx="700" cy="150" r="9" fill="#ff7a2f" />
          <circle cx="250" cy="460" r="7" fill="#c9bdeb" />
          <circle cx="560" cy="420" r="9" fill="#f3eee5" />
          <circle cx="790" cy="330" r="7" fill="#ff7a2f" />
        </g>
        <g fill="rgba(243,238,229,0.6)" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="2">
          <text x="188" y="392">Z-01 / DEFICIT</text>
          <text x="448" y="262">Z-02 / SURPLUS</text>
          <text x="640" y="132">Z-03 / DEFICIT</text>
          <text x="578" y="414">Z-04 / BALANCED</text>
        </g>
        <g fill="rgba(243,238,229,0.42)" fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="2">
          <text x="56" y="70">REPOSITIONING VECTORS</text>
          <text x="56" y="500">SCENARIO / ILLUSTRATIVE INPUT</text>
        </g>
      </svg>
    )
  }

  if (kind === 'records') {
    return (
      <svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Diagram of relational tables and query paths">
        <rect width="900" height="560" fill="#e7dcc8" />
        <g stroke="rgba(20,17,13,0.16)" strokeWidth="1">
          <path d="M0 140H900M0 280H900M0 420H900M225 0V560M450 0V560M675 0V560" />
        </g>
        <g>
          <rect x="90" y="118" width="250" height="170" fill="#f3eee5" stroke="#14110d" />
          <rect x="90" y="118" width="250" height="30" fill="#1b2fd6" />
          <text x="104" y="138" fill="#f3eee5" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.6">ALUMNI_MASTER</text>
          <g fill="rgba(20,17,13,0.62)" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            <text x="104" y="174">alumni_id · INT PK</text>
            <text x="104" y="200">full_name · VARCHAR</text>
            <text x="104" y="226">batch_year · YEAR</text>
            <text x="104" y="252">email · VARCHAR</text>
          </g>
        </g>
        <g>
          <rect x="540" y="96" width="270" height="150" fill="#f3eee5" stroke="#14110d" />
          <rect x="540" y="96" width="270" height="30" fill="#14110d" />
          <text x="554" y="116" fill="#f3eee5" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.6">EVENT_CATALOG</text>
          <g fill="rgba(20,17,13,0.62)" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            <text x="554" y="152">event_id · INT PK</text>
            <text x="554" y="178">title · VARCHAR</text>
            <text x="554" y="204">venue_capacity · INT</text>
            <text x="554" y="230">event_date · DATETIME</text>
          </g>
        </g>
        <g>
          <rect x="330" y="352" width="292" height="150" fill="#f3eee5" stroke="#14110d" />
          <rect x="330" y="352" width="292" height="30" fill="#e8432b" />
          <text x="344" y="372" fill="#f3eee5" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.6">EVENT_REGISTRATIONS</text>
          <g fill="rgba(20,17,13,0.62)" fontFamily="IBM Plex Mono, monospace" fontSize="10">
            <text x="344" y="408">reg_id · BIGINT PK</text>
            <text x="344" y="434">alumni_id · FK</text>
            <text x="344" y="460">event_id · FK</text>
            <text x="344" y="486">reg_status · ENUM</text>
          </g>
        </g>
        <g stroke="#1b2fd6" strokeWidth="1.3" fill="none" strokeDasharray="4 4">
          <path d="M340 230 Q420 250 470 352" />
          <path d="M540 190 Q470 240 470 352" />
          <path d="M215 288 Q240 330 330 400" />
        </g>
        <g fill="rgba(20,17,13,0.5)" fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="2">
          <text x="74" y="76">RELATIONAL SCHEMA / QUERY PATH</text>
          <text x="640" y="72">JDBC · PREPARED STATEMENTS</text>
        </g>
      </svg>
    )
  }

  if (kind === 'motion') {
    return (
      <svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Schematic gait waveform">
        <rect width="900" height="560" fill="#14110d" />
        <g stroke="rgba(243,238,229,0.1)" strokeWidth="1">
          <path d="M0 120H900M0 240H900M0 360H900M0 480H900" />
          <path d="M150 0V560M300 0V560M450 0V560M600 0V560M750 0V560" />
        </g>
        <rect x="540" y="70" width="360" height="420" fill="rgba(255,106,77,0.07)" />
        <path
          d="M0 300 C 70 170, 150 190, 240 300 C 330 410, 410 380, 500 300 C 590 220, 660 260, 760 340 C 830 396, 870 360, 900 300"
          fill="none"
          stroke="#ff6a4d"
          strokeWidth="3"
        />
        <path
          d="M0 350 C 60 380, 120 280, 200 292 C 280 304, 380 420, 480 408 C 580 396, 650 300, 740 330 C 810 354, 870 320, 900 300"
          fill="none"
          stroke="rgba(255,154,127,0.7)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <line x1="540" y1="60" x2="540" y2="500" stroke="#ff6a4d" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="540" cy="300" r="6" fill="#ff6a4d" />
        <g fill="rgba(243,238,229,0.55)" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="2">
          <text x="56" y="80">STANCE 60%</text>
          <text x="620" y="80">SWING 40%</text>
          <text x="56" y="504">HIP · KNEE FLEXION / KINEMATIC CHANNELS</text>
        </g>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 900 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Schematic fluid surface and breakwater">
      <rect width="900" height="560" fill="#2c1458" />
      <g fill="none" strokeWidth="2">
        <path d="M0 210 C 90 150, 150 150, 240 210 C 330 270, 390 270, 480 210 C 570 150, 630 150, 720 210 C 810 270, 860 270, 900 218" stroke="rgba(201,189,235,0.85)" />
        <path d="M0 260 C 90 200, 150 200, 240 260 C 330 320, 390 320, 480 260 C 570 200, 630 200, 720 260 C 810 320, 860 320, 900 268" stroke="rgba(201,189,235,0.5)" />
        <path d="M0 310 C 90 250, 150 250, 240 310 C 330 370, 390 370, 480 310 C 570 250, 630 250, 720 310 C 810 370, 860 370, 900 318" stroke="rgba(201,189,235,0.28)" />
        <path d="M0 360 C 90 300, 150 300, 240 360 C 330 420, 390 420, 480 360 C 570 300, 630 300, 720 360 C 810 420, 860 420, 900 368" stroke="rgba(201,189,235,0.16)" />
      </g>
      <rect x="300" y="300" width="190" height="210" fill="rgba(228,244,90,0.1)" stroke="#e4f45a" strokeWidth="1.4" />
      <path d="M490 510 L490 400 L560 400 L560 510" fill="rgba(255,122,47,0.2)" stroke="#ff7a2f" strokeWidth="1.4" />
      <circle cx="560" cy="390" r="26" fill="none" stroke="#ff7a2f" strokeWidth="1.4" />
      <g fill="rgba(243,238,229,0.6)" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="2">
        <text x="56" y="88">η(x,t) — SURFACE ELEVATION</text>
        <text x="300" y="332">BREAKWATER</text>
        <text x="564" y="456">WEC</text>
        <text x="56" y="522">HYBRID COASTAL SYSTEM / PINN STUDY</text>
      </g>
    </svg>
  )
}

export default function ShowreelModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  /* Each open starts at scene one. */
  useEffect(() => {
    if (!open) return
    setIndex(0)
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [open])

  useEffect(() => {
    if (!open || !playing || reduced) return
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % SCENES.length)
    }, 3200)
    return () => window.clearTimeout(timer)
  }, [open, playing, index, reduced])

  const step = (direction: number) => {
    setIndex((value) => (value + direction + SCENES.length) % SCENES.length)
  }

  const scene = SCENES[index]

  return (
    <Modal open={open} onClose={onClose} labelledBy="showreel-modal-title" panelClassName="reel-player">
      <div className="reel-player-bar">
        <span className="reel-player-brand" id="showreel-modal-title">
          ABDUL MOIZ / SHOWREEL 2026
        </span>
        <span className="reel-player-count">
          {scene.index} / {String(SCENES.length).padStart(2, '0')}
        </span>
        <div className="reel-player-controls">
          <button type="button" onClick={() => step(-1)} aria-label="Previous scene">
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            className="is-play"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? 'Pause showreel' : 'Play showreel'}
          >
            {playing ? <Pause size={13} /> : <Play size={13} fill="currentColor" strokeWidth={0} />}
            <span>{playing ? 'PAUSE' : 'PLAY'}</span>
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Next scene">
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            className="reel-player-close"
            onClick={onClose}
            aria-label="Close showreel"
            data-modal-initial-focus
          >
            <span>Close</span>
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="reel-player-stage">
        <div className="reel-scene-art" key={scene.id}>
          <SceneArt kind={scene.id} />
        </div>
        <div className="reel-scene-copy" key={`${scene.id}-copy`}>
          <span className="reel-scene-index">
            Scene {scene.index} — {scene.meta}
          </span>
          <h2>{scene.title}</h2>
          <p>{scene.note}</p>
          <span className="reel-scene-foot">Selected work / 01—07</span>
        </div>
      </div>

      <div className="reel-player-progress">
        {SCENES.map((item, itemIndex) => (
          <span
            key={item.id}
            className={itemIndex < index ? 'is-done' : itemIndex === index ? 'is-active' : ''}
          >
            {itemIndex === index && (
              <i
                className="reel-progress-fill"
                style={{ animationPlayState: playing && !reduced ? 'running' : 'paused' }}
              />
            )}
          </span>
        ))}
      </div>
    </Modal>
  )
}
