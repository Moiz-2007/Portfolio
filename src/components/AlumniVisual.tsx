import { useState } from 'react'
import { Database, Key, Server, Terminal } from 'lucide-react'

export default function AlumniVisual() {
  const [activeTable, setActiveTable] = useState<string>('events')
  const [activeQuery, setActiveQuery] = useState<number>(0)

  const queries = [
    'SELECT a.name, e.title, r.status FROM registrations r JOIN alumni a ON r.alumni_id = a.id JOIN events e ON r.event_id = e.id WHERE r.status="CONFIRMED";',
    'INSERT INTO attendance_log (reg_id, timestamp, scan_terminal) VALUES (1042, NOW(), "GATE_NORTH");',
    'SELECT event_id, COUNT(*) as attendees FROM registrations GROUP BY event_id ORDER BY attendees DESC;',
  ]

  return (
    <div className="alumni-vis-root">
      {/* Background Schema Grid */}
      <div className="alumni-vis-grid" />

      {/* Top Database Engine Status */}
      <div className="alumni-vis-hud">
        <div className="hud-metric">
          <Database size={12} style={{ color: 'var(--sage)', display: 'inline', marginRight: 4 }} />
          <span className="hud-tag">ENGINE</span>
          <span className="hud-val">MYSQL 8.0 · INNODB</span>
        </div>
        <div className="hud-metric">
          <Server size={12} style={{ color: 'var(--lime)', display: 'inline', marginRight: 4 }} />
          <span className="hud-tag">JDBC POOL</span>
          <span className="hud-val" style={{ color: 'var(--lime)' }}>ACTIVE [12/16 CONNS]</span>
        </div>
        <div className="hud-metric">
          <span className="hud-tag">LATENCY</span>
          <span className="hud-val" style={{ color: 'var(--sage)' }}>1.84 ms</span>
        </div>
      </div>

      {/* Interactive Relational Schema Diagram */}
      <div className="alumni-schema-container">
        {/* SVG Bezier Relation Lines */}
        <svg className="alumni-svg-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
          {/* Connector: ALUMNI_MASTER (left) -> REGISTRATIONS (center) */}
          <path
            d="M 32 36 C 44 36, 44 45, 54 45"
            fill="none"
            stroke="rgba(184,195,154,0.4)"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          {/* Connector: EVENTS (right) -> REGISTRATIONS (center) */}
          <path
            d="M 70 36 C 58 36, 58 45, 48 45"
            fill="none"
            stroke="rgba(215,255,114,0.45)"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          {/* Connector: REGISTRATIONS (center) -> ATTENDANCE (bottom) */}
          <path
            d="M 50 68 L 50 82"
            fill="none"
            stroke="rgba(184,195,154,0.3)"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />

          {/* Animated Data Packets */}
          <circle r="1.4" fill="#D7FF72">
            <animateMotion
              path="M 32 36 C 44 36, 44 45, 54 45"
              dur="2.8s"
              repeatCount="indefinite"
            />
          </circle>
          <circle r="1.4" fill="#B8C39A">
            <animateMotion
              path="M 70 36 C 58 36, 58 45, 48 45"
              dur="3.2s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>

        {/* Table 1: ALUMNI_MASTER */}
        <div
          className={`schema-table table-alumni ${activeTable === 'alumni' ? 'focused' : ''}`}
          onClick={() => setActiveTable('alumni')}
        >
          <div className="table-header">
            <span className="table-name">ALUMNI_MASTER</span>
            <span className="table-rows">1,240 rows</span>
          </div>
          <div className="table-fields">
            <div className="field-row pk">
              <Key size={10} className="key-icon" />
              <span className="f-name">alumni_id</span>
              <span className="f-type">INT PK</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">full_name</span>
              <span className="f-type">VARCHAR(80)</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">batch_year</span>
              <span className="f-type">YEAR</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">email</span>
              <span className="f-type">VARCHAR(120)</span>
            </div>
          </div>
        </div>

        {/* Table 2: EVENTS */}
        <div
          className={`schema-table table-events ${activeTable === 'events' ? 'focused' : ''}`}
          onClick={() => setActiveTable('events')}
        >
          <div className="table-header">
            <span className="table-name">EVENT_CATALOG</span>
            <span className="table-rows">18 events</span>
          </div>
          <div className="table-fields">
            <div className="field-row pk">
              <Key size={10} className="key-icon" />
              <span className="f-name">event_id</span>
              <span className="f-type">INT PK</span>
            </div>
            <div className="field-row">
              <span className="f-bullet">•</span>
              <span className="f-name">title</span>
              <span className="f-type">VARCHAR(100)</span>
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

        {/* Table 3: REGISTRATIONS (Bridge) */}
        <div
          className={`schema-table table-reg ${activeTable === 'reg' ? 'focused' : ''}`}
          onClick={() => setActiveTable('reg')}
        >
          <div className="table-header">
            <span className="table-name">EVENT_REGISTRATIONS</span>
            <span className="table-rows">4,820 rows</span>
          </div>
          <div className="table-fields">
            <div className="field-row pk">
              <Key size={10} className="key-icon" />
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

      {/* SQL Terminal Console Dock */}
      <div className="alumni-console-dock">
        <div className="console-bar">
          <Terminal size={11} style={{ color: 'var(--lime)' }} />
          <span className="console-title">JDBC TRANSACTION LOG</span>
          <div className="console-actions">
            <button
              type="button"
              className="console-btn"
              onClick={() => setActiveQuery((activeQuery + 1) % queries.length)}
            >
              CYCLE QUERY [{(activeQuery + 1)}/3]
            </button>
          </div>
        </div>
        <div className="console-body">
          <span className="console-prompt">&gt;</span>
          <code className="console-code">{queries[activeQuery]}</code>
        </div>
      </div>
    </div>
  )
}
