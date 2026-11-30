import { useState, useEffect } from 'react'
import { Activity, Car, Navigation, Zap } from 'lucide-react'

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

export default function RideBalanceVisual() {
  const [activeZone, setActiveZone] = useState<string>('Z-01')
  const [surgeActive, setSurgeActive] = useState<boolean>(true)
  const [rebalanceCount, setRebalanceCount] = useState<number>(38)

  useEffect(() => {
    const timer = setInterval(() => {
      setRebalanceCount(prev => (prev >= 60 ? 32 : prev + 1))
    }, 2800)
    return () => clearInterval(timer)
  }, [])

  const selected = ZONES.find(z => z.id === activeZone) || ZONES[0]
  const imbalanceDelta = selected.demand - selected.supply

  return (
    <div className="ride-vis-root">
      {/* City Map Grid Layer */}
      <div className="ride-vis-grid" />

      {/* Top telemetry HUD */}
      <div className="ride-vis-hud">
        <div className="hud-metric">
          <span className="hud-tag">ALGORITHM</span>
          <span className="hud-val">STOCHASTIC REPOSITIONING</span>
        </div>
        <div className="hud-metric">
          <span className="hud-tag">ACTIVE REBALANCING</span>
          <span className="hud-val" style={{ color: 'var(--lime)' }}>
            <Zap size={11} style={{ display: 'inline', marginRight: 4 }} />
            {rebalanceCount} VECTORS ACTIVE
          </span>
        </div>
        <div className="hud-metric">
          <span className="hud-tag">FLEET EQUILIBRIUM</span>
          <span className="hud-val" style={{ color: 'var(--sage)' }}>94.6%</span>
        </div>
      </div>

      {/* Interactive SVG Vector Network */}
      <svg className="ride-vis-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="vectorGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B8C39A" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#D7FF72" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="vectorGrad2" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#92958A" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#B8C39A" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Repositioning Vector Routes */}
        {/* Route: Z-02 (surplus) -> Z-01 (deficit) */}
        <path
          d="M 74 26 Q 50 15 28 32"
          fill="none"
          stroke="url(#vectorGrad1)"
          strokeWidth="1.2"
          strokeDasharray="3 2"
          className="animated-flow-path"
        />
        {/* Route: Z-04 (surplus) -> Z-03 (deficit) */}
        <path
          d="M 80 74 Q 60 82 42 70"
          fill="none"
          stroke="url(#vectorGrad1)"
          strokeWidth="1.2"
          strokeDasharray="3 2"
          className="animated-flow-path"
        />
        {/* Route: Z-02 -> Z-03 */}
        <path
          d="M 74 26 Q 64 52 42 70"
          fill="none"
          stroke="url(#vectorGrad2)"
          strokeWidth="0.8"
          strokeDasharray="2 2"
        />

        {/* Pulse Dispatched vehicles along vectors */}
        <circle r="1.6" fill="#D7FF72" className="vehicle-pulse-1">
          <animateMotion
            path="M 74 26 Q 50 15 28 32"
            dur="3.8s"
            repeatCount="indefinite"
          />
        </circle>
        <circle r="1.6" fill="#D7FF72" className="vehicle-pulse-2">
          <animateMotion
            path="M 80 74 Q 60 82 42 70"
            dur="4.5s"
            repeatCount="indefinite"
          />
        </circle>
      </svg>

      {/* Zone Node Markers */}
      {ZONES.map(zone => {
        const isSelected = zone.id === activeZone
        const isDeficit = zone.status === 'deficit'
        return (
          <button
            key={zone.id}
            type="button"
            className={`zone-marker ${isDeficit ? 'deficit' : 'surplus'} ${isSelected ? 'active' : ''}`}
            style={{ left: `${zone.coords.x}%`, top: `${zone.coords.y}%` }}
            onClick={() => setActiveZone(zone.id)}
            aria-label={`Zone ${zone.name}`}
          >
            <div className="zone-pulse-ring" />
            <div className="zone-core-dot" />
            <div className="zone-tooltip">
              <span className="zt-id">{zone.id}</span>
              <span className="zt-name">{zone.name}</span>
              <span className={`zt-delta ${isDeficit ? 'neg' : 'pos'}`}>
                {isDeficit ? `-${zone.demand - zone.supply} vehicles` : `+${zone.supply - zone.demand} surplus`}
              </span>
            </div>
          </button>
        )
      })}

      {/* Bottom Live Inspector Dock */}
      <div className="ride-vis-dock">
        <div className="dock-left">
          <div className="dock-zone-tag">
            <Navigation size={12} style={{ color: 'var(--sage)' }} />
            <span>SELECTED ZONE: {selected.id} — {selected.name.toUpperCase()}</span>
          </div>
          <div className="dock-stats">
            <span className="dock-stat">
              Demand: <b>{selected.demand}/h</b>
            </span>
            <span className="dock-stat">
              Supply: <b>{selected.supply}</b>
            </span>
            <span className={`dock-stat ${imbalanceDelta > 0 ? 'imbalance-alert' : 'imbalance-ok'}`}>
              Imbalance: <b>{imbalanceDelta > 0 ? `+${imbalanceDelta} Deficit` : `${imbalanceDelta} Surplus`}</b>
            </span>
          </div>
        </div>
        <div className="dock-right">
          <button
            type="button"
            className={`surge-toggle ${surgeActive ? 'on' : ''}`}
            onClick={() => setSurgeActive(!surgeActive)}
          >
            <Activity size={12} />
            <span>{surgeActive ? 'PREDICTIVE REBALANCING' : 'STATIC DISPATCH'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
