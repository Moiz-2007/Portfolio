import { AlertTriangle, Cpu, Eye, FileCode2, GitBranch, Layers, ShieldCheck, Trophy } from 'lucide-react'

export function WildlifeVisual() {
  return (
    <div className="collab-micro-vis wildlife-bg">
      <div className="sensor-hud-top">
        <span className="thermal-tag"><Eye size={10} style={{ display: 'inline', marginRight: 4 }} />THERMAL_CAM_04</span>
        <span className="sensor-coords">LAT 11.492° N · LON 76.711° E</span>
      </div>
      <div className="wildlife-target-box">
        <div className="target-corners" />
        <span className="target-label">Panthera tigris [94.2%]</span>
        <span className="target-sub">GEO-FENCE ZONE B · MONITORED</span>
      </div>
      <div className="sensor-hud-bottom">
        <span>IR SENSOR 60FPS</span>
        <span>UI FRONTEND ARCHITECTURE</span>
      </div>
    </div>
  )
}

export function FinSentinelVisual() {
  return (
    <div className="collab-micro-vis fin-bg">
      <div className="sensor-hud-top">
        <span className="fin-tag"><Cpu size={10} style={{ display: 'inline', marginRight: 4 }} />AI AGENT PIPELINE</span>
        <span className="trophy-badge"><Trophy size={10} style={{ display: 'inline', marginRight: 4 }} />3RD PLACE HACKATHON</span>
      </div>
      <div className="fin-stream-lines">
        <div className="stream-row alert">
          <span className="tx-id">TX-9842</span>
          <span className="tx-val">$48,200.00</span>
          <span className="tx-flag">ANOMALY [RISK 0.89]</span>
        </div>
        <div className="stream-row ok">
          <span className="tx-id">TX-9843</span>
          <span className="tx-val">$1,250.00</span>
          <span className="tx-flag">VERIFIED</span>
        </div>
        <div className="stream-row ok">
          <span className="tx-id">TX-9844</span>
          <span className="tx-val">$320.50</span>
          <span className="tx-flag">VERIFIED</span>
        </div>
      </div>
      <div className="sensor-hud-bottom">
        <span>REAL-TIME TRANSACTION AUDIT</span>
        <span>BACKEND DATA STREAM</span>
      </div>
    </div>
  )
}

export function RoadWatchVisual() {
  return (
    <div className="collab-micro-vis road-bg">
      <div className="sensor-hud-top">
        <span className="road-tag"><AlertTriangle size={10} style={{ display: 'inline', marginRight: 4 }} />ROAD SURFACE SCAN</span>
        <span className="road-status">GPS SYNC ACTIVE</span>
      </div>
      <div className="road-radar">
        <div className="radar-sweep" />
        <div className="pothole-blip" style={{ top: '40%', left: '55%' }}>
          <span className="blip-label">POTHOLE D1 [DEPTH 4.2cm]</span>
        </div>
        <div className="pothole-blip" style={{ top: '65%', left: '32%' }}>
          <span className="blip-label">SURFACE CRACK C2</span>
        </div>
      </div>
      <div className="sensor-hud-bottom">
        <span>HAZARD INDEX: MODERATE</span>
        <span>HACKATHON COLLABORATIVE</span>
      </div>
    </div>
  )
}

export function SoftwareForensicsVisual() {
  return (
    <div className="collab-micro-vis forensics-bg">
      <div className="sensor-hud-top">
        <span className="forensics-tag"><FileCode2 size={10} style={{ display: 'inline', marginRight: 4 }} />AST REPO ANALYZER</span>
        <span className="forensics-status">STATIC ANALYSIS</span>
      </div>
      <div className="forensics-modules">
        <div className="module-chip done">
          <Layers size={10} />
          <span>ANALYZER</span>
        </div>
        <div className="module-chip done">
          <ShieldCheck size={10} />
          <span>DETECTOR</span>
        </div>
        <div className="module-chip active">
          <GitBranch size={10} />
          <span>REPAIR</span>
        </div>
        <div className="module-chip pending">
          <ShieldCheck size={10} />
          <span>VERIFIER</span>
        </div>
      </div>
      <div className="forensics-report">
        <span>DETECTED: 14 DEAD FUNCTIONS · 3 GHOST DEPS</span>
      </div>
      <div className="sensor-hud-bottom">
        <span>PYTHON BACKEND ARCHITECTURE</span>
        <span>RESUME VERIFIED</span>
      </div>
    </div>
  )
}
