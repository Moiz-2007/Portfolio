import { useState } from 'react'
import { Activity, Navigation } from 'lucide-react'

/*
 * Scenario instrument for RideBalance.
 *
 * The zone figures below are illustrative scenario inputs for the visual —
 * they are labelled as such and are not presented as outputs or live data
 * from the implemented simulation.
 */

interface ZoneData {
  id: string
  name: string
  demand: number
  supply: number
  status: 'surplus' | 'deficit' | 'balanced'
  coords: { x: number; y: number }
}

const ZONES: ZoneData[] = [
  { id: 'Z-01', name: 'Downtown Core', demand: 92, supply: 54, status: 'deficit', coords: { x: 28, y: 32 } },
  { id: 'Z-02', name: 'Tech Corridor', demand: 64, supply: 78, status: 'surplus', coords: { x: 74, y: 26 } },
  { id: 'Z-03', name: 'Station Hub', demand: 85, supply: 60, status: 'deficit', coords: { x: 42, y: 70 } },
  { id: 'Z-04', name: 'West Suburbs', demand: 32, supply: 68, status: 'surplus', coords: { x: 80, y: 74 } },
]

const SURPLUS = ZONES.filter((zone) => zone.supply > zone.demand).length
const DEFICIT = ZONES.filter((zone) => zone.demand > zone.supply).length

export default function RideBalanceVisual() {
  const [activeZone, setActiveZone] = useState<string>('Z-01')
  const [repositioning, setRepositioning] = useState<boolean>(true)

  const selected = ZONES.find((zone) => zone.id === activeZone) ?? ZONES[0]
  const imbalance = selected.demand - selected.supply

  return (
    <div className="ride-vis-root">
      <div className="ride-vis-grid" />

      <div className="ride-vis-hud">
        <div className="hud-metric">
          <span className="hud-tag">SCENARIO / ILLUSTRATIVE INPUT</span>
          <span className="hud-val">ZONE-LEVEL DEMAND &amp; SUPPLY</span>
        </div>
        <div className="hud-metric">
          <span className="hud-tag">REPOSITIONING ROUTES</span>
          <span className="hud-val" style={{ color: 'var(--lime)' }}>
            <Activity size={10} style={{ display: 'inline', marginRight: 4 }} />
            {DEFICIT} DEFICIT / {SURPLUS} SURPLUS
          </span>
        </div>
        <div className="hud-metric">
          <span className="hud-tag">OBJECTIVE</span>
          <span className="hud-val" style={{ color: 'var(--sage)' }}>MINIMISE IMBALANCE</span>
        </div>
      </div>

      <div className="ride-map">
      <svg className="ride-vis-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="vectorGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C9BDEB" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FF7A2F" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="vectorGrad2" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#C9BDEB" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#C9BDEB" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        <path
          d="M 74 26 Q 50 15 28 32"
          fill="none"
          stroke="url(#vectorGrad1)"
          strokeWidth="1.2"
          strokeDasharray="3 2"
          className={repositioning ? 'animated-flow-path' : undefined}
        />
        <path
          d="M 80 74 Q 60 82 42 70"
          fill="none"
          stroke="url(#vectorGrad1)"
          strokeWidth="1.2"
          strokeDasharray="3 2"
          className={repositioning ? 'animated-flow-path' : undefined}
        />
        <path
          d="M 74 26 Q 64 52 42 70"
          fill="none"
          stroke="url(#vectorGrad2)"
          strokeWidth="0.8"
          strokeDasharray="2 2"
        />

        {repositioning && (
          <>
            <circle r="1.5" fill="#FF7A2F">
              <animateMotion path="M 74 26 Q 50 15 28 32" dur="3.8s" repeatCount="indefinite" />
            </circle>
            <circle r="1.5" fill="#FF7A2F">
              <animateMotion path="M 80 74 Q 60 82 42 70" dur="4.5s" repeatCount="indefinite" />
            </circle>
          </>
        )}
      </svg>

      {ZONES.map((zone) => {
        const isSelected = zone.id === activeZone
        const isDeficit = zone.status === 'deficit'
        return (
          <button
            key={zone.id}
            type="button"
            className={`zone-marker ${isDeficit ? 'deficit' : 'surplus'} ${isSelected ? 'active' : ''}`}
            style={{ left: `${zone.coords.x}%`, top: `${zone.coords.y}%` }}
            onClick={() => setActiveZone(zone.id)}
            aria-label={`Inspect zone ${zone.name}`}
            aria-pressed={isSelected}
          >
            <span className="zone-pulse-ring" />
            <span className="zone-core-dot" />
            <span className="zone-tooltip">
              <span className="zt-id">{zone.id}</span>
              <span className="zt-name">{zone.name}</span>
              <span className={`zt-delta ${isDeficit ? 'neg' : 'pos'}`}>
                {isDeficit ? `-${zone.demand - zone.supply} demand gap` : `+${zone.supply - zone.demand} spare supply`}
              </span>
            </span>
          </button>
        )
      })}
      </div>

      <div className="ride-vis-dock">
        <div className="dock-left">
          <div className="dock-zone-tag">
            <Navigation size={11} style={{ color: 'var(--sage)' }} />
            <span>SELECTED: {selected.id} — {selected.name.toUpperCase()}</span>
          </div>
          <div className="dock-stats">
            <span className="dock-stat">Demand: <b>{selected.demand}/h</b></span>
            <span className="dock-stat">Supply: <b>{selected.supply}</b></span>
            <span className={`dock-stat ${imbalance > 0 ? 'imbalance-alert' : ''}`}>
              Imbalance: <b>{imbalance > 0 ? `+${imbalance} gap` : `${Math.abs(imbalance)} spare`}</b>
            </span>
          </div>
        </div>
        <div className="dock-right">
          <button
            type="button"
            className={`surge-toggle ${repositioning ? 'on' : ''}`}
            onClick={() => setRepositioning((value) => !value)}
            aria-pressed={repositioning}
          >
            <Activity size={11} />
            <span>{repositioning ? 'REPOSITIONING ON' : 'STATIC DISPATCH'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
