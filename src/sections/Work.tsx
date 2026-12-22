import { Suspense, lazy } from 'react'
import { ArrowUpRight, Github } from 'lucide-react'
import { FEATURED } from '../data/portfolio'
import RideBalanceVisual from '../components/RideBalanceVisual'
import AlumniVisual from '../components/AlumniVisual'
import GaitVisual from '../components/GaitVisual'

const DotReveal = lazy(() => import('../components/dots/DotReveal'))

const REVEAL_PALETTE: Record<string, { color: string; accent: string }> = {
  ridebalance: { color: '#f3eee5', accent: '#ff7a2f' },
  alumni: { color: '#f3eee5', accent: '#e4f45a' },
  gait: { color: '#14110d', accent: '#f3eee5' },
}

function Visual({ id }: { id: string }) {
  if (id === 'ridebalance') return <RideBalanceVisual />
  if (id === 'alumni') return <AlumniVisual />
  return <GaitVisual />
}

export default function Work() {
  return (
    <section className="chapter work" id="work" data-chapter="Work" data-chapter-index="01">
      <div className="wrap">
        <header className="chapter-head">
          <div className="chapter-label" data-reveal>
            <span>01</span>
            <span className="chapter-label-line" />
            <span>Featured work / independent</span>
          </div>
          <div className="chapter-head-grid">
            <h2 className="chapter-title">
              <span className="mask" data-line>
                <span>Three systems,</span>
              </span>
              <span className="mask" data-line>
                <span>
                  built <em>independently.</em>
                </span>
              </span>
            </h2>
            <p className="chapter-desc" data-reveal>
              Three independent projects: a fleet repositioning simulator, a relational records
              system and a gait analysis tool. Each covers the full path from data model to
              interface.
            </p>
          </div>
        </header>
      </div>

      <div className="project-stack">
        {FEATURED.map((project) => (
          <article className="universe" data-universe={project.id} key={project.id}>
            <div className="wrap">
              <header className="universe-head">
                <span className="universe-index">{project.index}</span>
                <div className="universe-title-block">
                  <span className="universe-kicker">{project.kicker}</span>
                  <h3 className="universe-name">{project.name}</h3>
                </div>
                <span className="universe-mark" aria-hidden="true">
                  {project.index}
                </span>
              </header>

              <div className="universe-body">
                <div className="universe-visual">
                  <div className="viz-shell">
                    <Visual id={project.id} />
                    <Suspense fallback={null}>
                      <DotReveal
                        color={REVEAL_PALETTE[project.id]?.color}
                        accent={REVEAL_PALETTE[project.id]?.accent}
                      />
                    </Suspense>
                  </div>
                  <span className="universe-figure">{project.figure}</span>
                </div>

                <div className="universe-copy">
                  <p className="universe-summary">{project.summary}</p>

                  <dl className="project-facts">
                    {project.facts.map((fact) => (
                      <div key={fact.label}>
                        <dt>{fact.label}</dt>
                        <dd>{fact.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <ul className="tech-row" aria-label="Technologies">
                    {project.tech.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>

                  <div className="project-footer">
                    {project.repo ? (
                      <a href={project.repo} target="_blank" rel="noreferrer" className="link-arrow">
                        <Github size={14} />
                        <span>Repository</span>
                        <ArrowUpRight size={14} className="link-arrow-icon" />
                      </a>
                    ) : (
                      <span className="link-note">
                        <span className="link-note-dot" />
                        {project.repoNote}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
