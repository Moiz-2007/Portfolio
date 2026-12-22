import { TOOLKIT } from '../data/portfolio'

export default function Toolkit() {
  return (
    <section className="chapter toolkit" id="toolkit" data-chapter="Toolkit" data-chapter-index="05">
      <div className="wrap">
        <header className="chapter-head">
          <div className="chapter-label" data-reveal>
            <span>05</span>
            <span className="chapter-label-line" />
            <span>Technical toolkit</span>
          </div>
          <div className="chapter-head-grid">
            <h2 className="chapter-title">
              <span className="mask" data-line>
                <span>What I work</span>
              </span>
              <span className="mask" data-line>
                <span>
                  <em>with.</em>
                </span>
              </span>
            </h2>
            <p className="chapter-desc" data-reveal>
              Languages, frameworks and foundations I use, grouped by category.
            </p>
          </div>
        </header>

        <div className="toolkit-table">
          {TOOLKIT.map((group, index) => (
            <div className="toolkit-row" key={group.cat} data-reveal>
              <span className="toolkit-index">{String(index + 1).padStart(2, '0')}</span>
              <div className="toolkit-meta">
                <h3>{group.cat}</h3>
                <p>{group.summary}</p>
              </div>
              <ul className="toolkit-items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
