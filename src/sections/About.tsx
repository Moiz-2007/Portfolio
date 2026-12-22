import { PROFILE } from '../data/portfolio'

export default function About() {
  return (
    <section className="chapter about" id="about" data-chapter="About" data-chapter-index="04">
      <div className="wrap">
        <div className="chapter-label" data-reveal>
          <span>04</span>
          <span className="chapter-label-line" />
          <span>About</span>
        </div>

        <div className="about-layout">
          <div className="about-intro">
            <h2 className="about-title">
              <span className="mask" data-line>
                <span>Reliable software.</span>
              </span>
              <span className="mask" data-line>
                <span>
                  <em>Useful interfaces.</em>
                </span>
              </span>
            </h2>

            <p className="about-lead" data-reveal>
              I&rsquo;m Abdul Moiz, a Computer Science student at VIT Vellore. I build reliable
              software, model complex systems and design interfaces that make technical information
              useful.
            </p>

            <div className="about-body">
              <p data-reveal>
                My work covers fleet repositioning simulation, relational database systems and gait
                analysis applications. I focus on clean architecture, clear data models and
                interfaces that hold up in daily use.
              </p>
              <p data-reveal>
                I&rsquo;m looking for software engineering internships where I can work on backend
                systems, simulation and data-driven applications with an experienced team.
              </p>
            </div>
          </div>

          <aside className="about-aside">
            <div className="record-card" data-reveal>
              <div className="record-head">
                <span>ACADEMIC RECORD</span>
                <span className="record-status">ENROLLED</span>
              </div>
              <div className="record-degree">{PROFILE.degree}</div>
              <div className="record-school">{PROFILE.university}</div>
              <dl className="record-facts">
                <div>
                  <dt>Years</dt>
                  <dd>{PROFILE.years}</dd>
                </div>
                <div>
                  <dt>CGPA</dt>
                  <dd className="is-lime">{PROFILE.cgpa} / 10</dd>
                </div>
                <div>
                  <dt>Base</dt>
                  <dd>{PROFILE.location}</dd>
                </div>
              </dl>
            </div>

            <div className="signal-grid">
              <div data-reveal>
                <span className="signal-value">8.96</span>
                <span className="signal-label">CGPA / ACADEMIC STANDING</span>
              </div>
              <div data-reveal>
                <span className="signal-value">3rd</span>
                <span className="signal-label">HACKGRID HACKATHON</span>
              </div>
              <div data-reveal>
                <span className="signal-value">2029</span>
                <span className="signal-label">B.TECH GRADUATION</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
