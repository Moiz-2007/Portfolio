import { COLLABORATIONS, FEATURED, PROFILE } from '../data/portfolio'

const DISCIPLINES = [
  {
    id: 'SYS',
    title: 'Systems & simulation',
    copy: 'Fleet repositioning simulation, relational records and consistent state.',
  },
  {
    id: 'INT',
    title: 'Interface craft',
    copy: 'React and TypeScript interfaces that make technical data clear.',
  },
  {
    id: 'DAT',
    title: 'Data & analysis',
    copy: 'Python analysis, statistics and kinematic measurement.',
  },
  {
    id: 'RES',
    title: 'Applied research',
    copy: 'Physics-informed models for coastal hydrodynamics.',
  },
]

const BAND = [
  'SOFTWARE ENGINEERING',
  'BACKEND SYSTEMS',
  'SIMULATION & DATA',
  'APPLIED RESEARCH',
  'VIT VELLORE',
]

export default function StudioIntro() {
  const systems = String(FEATURED.length).padStart(2, '0')
  const collaborations = String(COLLABORATIONS.length).padStart(2, '0')

  return (
    <section className="studio" id="studio" data-chapter="Introduction" data-chapter-index="00">
      <div className="wrap">
        <div className="studio-top" data-reveal>
          <span>Introduction / 2026</span>
          <span>VIT Vellore — Computer Science</span>
        </div>

        <h2 className="studio-statement">
          <span className="mask" data-line>
            <span>Abdul Moiz builds</span>
          </span>
          <span className="mask" data-line>
            <span>
              software, <em>systems</em>
            </span>
          </span>
          <span className="mask" data-line>
            <span>
              &amp; digital <em>experiences.</em>
            </span>
          </span>
        </h2>

        <div className="studio-grid">
          <div className="studio-lede">
            <p data-reveal>
              Computer Science student at VIT Vellore, focused on software engineering, backend
              systems, simulation and data-driven applications.
            </p>
            <p data-reveal>
              I develop practical solutions by combining engineering fundamentals with thoughtful
              interface design. Interested in building reliable software, modelling complex systems
              and developing interfaces that make technical information useful.
            </p>
          </div>

          <ul className="studio-disciplines">
            {DISCIPLINES.map((discipline, index) => (
              <li className="studio-discipline" key={discipline.id} data-reveal data-reveal-group="disciplines">
                <span className="studio-discipline-id">
                  {discipline.id}
                  <i>{String(index + 1).padStart(2, '0')}</i>
                </span>
                <span className="studio-discipline-title">{discipline.title}</span>
                <span className="studio-discipline-copy">{discipline.copy}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="studio-facts">
          <div data-reveal>
            <span className="studio-fact-value">{PROFILE.cgpa}</span>
            <span className="studio-fact-label">CGPA / {PROFILE.years}</span>
          </div>
          <div data-reveal>
            <span className="studio-fact-value">{systems}</span>
            <span className="studio-fact-label">INDEPENDENT SYSTEMS</span>
          </div>
          <div data-reveal>
            <span className="studio-fact-value">{collaborations}</span>
            <span className="studio-fact-label">COLLABORATIVE BUILDS</span>
          </div>
          <div data-reveal>
            <span className="studio-fact-value">01</span>
            <span className="studio-fact-label">RESEARCH PROGRAMME</span>
          </div>
        </div>
      </div>

      <div className="studio-band" aria-hidden="true">
        <div className="studio-band-track">
          {[0, 1].map((copy) => (
            <div className="studio-band-set" key={copy}>
              {BAND.map((item) => (
                <span key={`${copy}-${item}`}>
                  {item} <b>◆</b>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
