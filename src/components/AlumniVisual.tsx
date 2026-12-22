import { useState } from 'react'
import { Database, Key, Server, Terminal } from 'lucide-react'

/*
 * Schema instrument for the Alumni Meet Management System.
 * Table shapes mirror the project's relational model; the SQL shown is a
 * representative query pattern, not a captured log.
 */

const QUERIES = [
  'SELECT a.name, e.title, r.status FROM registrations r JOIN alumni a ON r.alumni_id = a.id JOIN events e ON r.event_id = e.id WHERE r.status = "CONFIRMED";',
  'INSERT INTO attendance_log (reg_id, timestamp, scan_terminal) VALUES (?, ?, ?);',
  'SELECT event_id, COUNT(*) AS attendees FROM registrations GROUP BY event_id ORDER BY attendees DESC;',
]

export default function AlumniVisual() {
  const [activeTable, setActiveTable] = useState<string>('events')
  const [activeQuery, setActiveQuery] = useState<number>(0)

  return (
    <div className="alumni-vis-root">
      <div className="alumni-vis-grid" />

      <div className="alumni-vis-hud">
        <div className="hud-metric">
          <Database size={11} style={{ color: 'var(--sage)', display: 'inline', marginRight: 4 }} />
          <span className="hud-tag">STORAGE</span>
          <span className="hud-val">MYSQL · RELATIONAL SCHEMA</span>
        </div>
        <div className="hud-metric">
          <Server size={11} style={{ color: 'var(--lime)', display: 'inline', marginRight: 4 }} />
          <span className="hud-tag">DATA ACCESS</span>
          <span className="hud-val" style={{ color: 'var(--lime)' }}>JDBC · PREPARED STATEMENTS</span>
        </div>
        <div className="hud-metric">
          <span className="hud-tag">INTERFACE</span>
          <span className="hud-val" style={{ color: 'var(--sage)' }}>JAVA SWING</span>
        </div>
      </div>

      <div className="alumni-schema-container">
        <svg className="alumni-svg-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 32 36 C 44 36, 44 45, 54 45" fill="none" stroke="rgba(184,195,154,0.4)" strokeWidth="1.2" strokeDasharray="3 2" />
          <path d="M 70 36 C 58 36, 58 45, 48 45" fill="none" stroke="rgba(215,255,114,0.45)" strokeWidth="1.2" strokeDasharray="3 2" />
          <path d="M 50 68 L 50 82" fill="none" stroke="rgba(184,195,154,0.3)" strokeWidth="1.2" strokeDasharray="2 2" />

          <circle r="1.3" fill="#E4F45A">
            <animateMotion path="M 32 36 C 44 36, 44 45, 54 45" dur="2.8s" repeatCount="indefinite" />
          </circle>
          <circle r="1.3" fill="#F3EEE5">
            <animateMotion path="M 70 36 C 58 36, 58 45, 48 45" dur="3.2s" repeatCount="indefinite" />
          </circle>
        </svg>

        <div
          className={`schema-table table-alumni ${activeTable === 'alumni' ? 'focused' : ''}`}
          onClick={() => setActiveTable('alumni')}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => event.key === 'Enter' && setActiveTable('alumni')}
        >
          <div className="table-header">
            <span className="table-name">ALUMNI_MASTER</span>
            <span className="table-rows">4 COL</span>
          </div>
          <div className="table-fields">
            <div className="field-row pk">
              <Key size={9} className="key-icon" />
              <span className="f-name">alumni_id</span>
              <span className="f-type">INT PK</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">full_name</span>
              <span className="f-type">VARCHAR</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">batch_year</span>
              <span className="f-type">YEAR</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">email</span>
              <span className="f-type">VARCHAR</span>
            </div>
          </div>
        </div>

        <div
          className={`schema-table table-events ${activeTable === 'events' ? 'focused' : ''}`}
          onClick={() => setActiveTable('events')}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => event.key === 'Enter' && setActiveTable('events')}
        >
          <div className="table-header">
            <span className="table-name">EVENT_CATALOG</span>
            <span className="table-rows">4 COL</span>
          </div>
          <div className="table-fields">
            <div className="field-row pk">
              <Key size={9} className="key-icon" />
              <span className="f-name">event_id</span>
              <span className="f-type">INT PK</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">title</span>
              <span className="f-type">VARCHAR</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">venue_capacity</span>
              <span className="f-type">INT</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">event_date</span>
              <span className="f-type">DATETIME</span>
            </div>
          </div>
        </div>

        <div
          className={`schema-table table-reg ${activeTable === 'reg' ? 'focused' : ''}`}
          onClick={() => setActiveTable('reg')}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => event.key === 'Enter' && setActiveTable('reg')}
        >
          <div className="table-header">
            <span className="table-name">EVENT_REGISTRATIONS</span>
            <span className="table-rows">4 COL</span>
          </div>
          <div className="table-fields">
            <div className="field-row pk">
              <Key size={9} className="key-icon" />
              <span className="f-name">reg_id</span>
              <span className="f-type">BIGINT PK</span>
            </div>
            <div className="field-row fk">
              <span className="fk-tag">FK</span>
              <span className="f-name">alumni_id</span>
              <span className="f-type">INT</span>
            </div>
            <div className="field-row fk">
              <span className="fk-tag">FK</span>
              <span className="f-name">event_id</span>
              <span className="f-type">INT</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">reg_status</span>
              <span className="f-type">ENUM</span>
            </div>
          </div>
        </div>
      </div>

      <div className="alumni-console-dock">
        <div className="console-bar">
          <Terminal size={10} style={{ color: 'var(--lime)' }} />
          <span className="console-title">QUERY PATTERN / ILLUSTRATIVE</span>
          <button
            type="button"
            className="console-btn"
            onClick={() => setActiveQuery((value) => (value + 1) % QUERIES.length)}
          >
            NEXT [{(activeQuery + 1)}/{QUERIES.length}]
          </button>
        </div>
        <div className="console-body">
          <span className="console-prompt">&gt;</span>
          <code className="console-code">{QUERIES[activeQuery]}</code>
        </div>
      </div>
    </div>
  )
}
