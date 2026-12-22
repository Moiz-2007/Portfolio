import { RESEARCH } from '../data/portfolio'

export default function Research() {
  return (
    <section
      className="chapter research"
      id="research"
      data-chapter="Research"
      data-chapter-index="03"
      data-research
    >
      <div className="wrap">
        <div className="chapter-label" data-reveal>
          <span>03</span>
          <span className="chapter-label-line" />
          <span>Research / applied science</span>
        </div>

        <div className="research-layout">
          <div className="research-copy">
            <span className="research-status" data-reveal>
              <span className="research-status-dot" />
              {RESEARCH.status}
            </span>

            <h2 className="research-title">
              <span className="mask" data-line>
                <span>Hydrodynamic analysis of a</span>
              </span>
              <span className="mask" data-line>
                <span>hybrid breakwater–wave</span>
              </span>
              <span className="mask" data-line>
                <span>
                  energy converter <em>using PINNs.</em>
                </span>
              </span>
            </h2>

            <p className="research-summary" data-reveal>
              {RESEARCH.summary}
            </p>

            <dl className="research-facts">
              {RESEARCH.fields.map((field) => (
                <div key={field.label}>
                  <dt>{field.label}</dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <figure className="research-instrument" data-reveal>
            <div className="instrument-head">
              <span>FIG. 04 — FLUID FIELD / SCHEMATIC</span>
              <span className="instrument-live">
                <span className="instrument-dot" />
                MODEL INPUT
              </span>
            </div>

            <svg className="instrument-wave" viewBox="0 0 520 260" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Schematic fluid surface elevation waveform">
              <defs>
                <linearGradient id="waveGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#1B2FD6" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#E8432B" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1B2FD6" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {[52, 104, 156, 208].map((y) => (
                <line key={y} x1="0" y1={y} x2="520" y2={y} stroke="rgba(240,239,231,0.06)" strokeWidth="1" />
              ))}
              {[86, 173, 260, 347, 434].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="260" stroke="rgba(240,239,231,0.04)" strokeWidth="1" />
              ))}

              <line x1="0" y1="160" x2="520" y2="160" stroke="rgba(184,195,154,0.35)" strokeDasharray="5 5" />
              <line x1="0" y1="214" x2="520" y2="214" stroke="rgba(146,149,138,0.25)" />

              <path
                d="M 0 150 C 40 96, 70 96, 104 146 C 138 196, 168 196, 202 150 C 236 104, 266 104, 300 152 C 334 200, 364 200, 398 152 C 432 104, 462 108, 496 148 L 520 150"
                fill="none"
                stroke="url(#waveGrad)"
                strokeWidth="2"
                data-waveform
              />
              <path
                d="M 0 196 C 50 176, 90 214, 140 196 C 190 178, 230 216, 280 198 C 330 180, 370 214, 420 196 C 460 182, 490 206, 520 196"
                fill="none"
                stroke="rgba(20,17,13,0.28)"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <path
                d="M 118 214 L 118 150 L 176 150 L 176 214 Z"
                fill="rgba(27,47,214,0.07)"
                stroke="rgba(27,47,214,0.55)"
                strokeWidth="1.2"
              />
              <text x="122" y="232" fill="rgba(20,17,13,0.65)" fontSize="10" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
                BREAKWATER
              </text>
              <text x="330" y="232" fill="rgba(20,17,13,0.65)" fontSize="10" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
                WAVE ENERGY CONVERTER
              </text>
              <text x="8" y="18" fill="rgba(20,17,13,0.65)" fontSize="10" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.2">
                η(x,t) — SURFACE ELEVATION
              </text>
            </svg>

            <div className="instrument-channels">
              {RESEARCH.channels.map((channel) => (
                <div key={channel.id} className="instrument-channel">
                  <span className="instrument-channel-id">{channel.id}</span>
                  <span className="instrument-channel-label">{channel.label}</span>
                  <span className="instrument-channel-value">{channel.value}</span>
                </div>
              ))}
            </div>
          </figure>
        </div>
      </div>
    </section>
  )
}
