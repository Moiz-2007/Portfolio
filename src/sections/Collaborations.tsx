import { ArrowUpRight, Github } from 'lucide-react'
import { COLLABORATIONS } from '../data/portfolio'
import {
  WildlifeVisual,
  FinSentinelVisual,
  RoadWatchVisual,
  SoftwareForensicsVisual,
} from '../components/CollaborativeVisuals'

function Visual({ visual }: { visual: string }) {
  if (visual === 'wildlife') return <WildlifeVisual />
  if (visual === 'finsentinel') return <FinSentinelVisual />
  if (visual === 'roadwatch') return <RoadWatchVisual />
  return <SoftwareForensicsVisual />
}

export default function Collaborations() {
  return (
    <section className="chapter collab" id="collab" data-chapter="Collaborations" data-chapter-index="02">
      <div className="wrap">
        <header className="chapter-head">
          <div className="chapter-label" data-reveal>
            <span>02</span>
            <span className="chapter-label-line" />
            <span>Collaborative work</span>
          </div>
          <div className="chapter-head-grid">
            <h2 className="chapter-title">
              <span className="mask" data-line>
                <span>Built in</span>
              </span>
              <span className="mask" data-line>
                <span>
                  <em>teams.</em>
                </span>
              </span>
            </h2>
            <p className="chapter-desc" data-reveal>
              Team and hackathon projects. Each entry lists only the contribution I made.
            </p>
          </div>
        </header>

        <div className="collab-list">
          {COLLABORATIONS.map((project) => (
            <article className={`collab-row accent-${project.accent}`} key={project.id} data-reveal>
              <div className="collab-visual">
                <div className="viz-shell viz-shell--micro">
                  <Visual visual={project.visual} />
                </div>
              </div>

              <div className="collab-copy">
                <div className="collab-topline">
                  <span className="collab-index">{project.index}</span>
                  <span className="collab-role">{project.role}</span>
                  {project.note && <span className="collab-note">{project.note}</span>}
                </div>

                <h3 className="collab-name">{project.name}</h3>
                <p className="collab-summary">{project.summary}</p>

                <ul className="tech-row" aria-label="Technologies">
                  {project.tech.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>

              <div className="collab-action">
                {project.repo ? (
                  <a
                    href={project.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="collab-link"
                    aria-label={`${project.name} repository`}
                  >
                    <Github size={15} />
                    <ArrowUpRight size={16} className="collab-link-icon" />
                  </a>
                ) : (
                  <span className="collab-link is-static" aria-hidden="true">
                    <Github size={15} />
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        <p className="collab-footnote">
          Software Forensics has no public repository. The FinSentinel entry reflects a third-place
          HackGrid finish as part of a team.
        </p>
      </div>
    </section>
  )
}
