import { AlertTriangle, Cpu, Eye, FileCode2, GitBranch, Layers, ShieldCheck } from 'lucide-react'

/* Micro-instruments for the collaboration chapter. These present the kind of
   interface each project involves; they do not report live or measured data. */

export function WildlifeVisual() {
  return (
    <div className="collab-micro-vis wildlife-bg">
      <div className="sensor-hud-top">
        <span>
          <Eye size={9} style={{ display: 'inline', marginRight: 4 }} />
          IR CAMERA FEED
        </span>
        <span>PERIMETER ZONE B</span>
      </div>

      <div className="wildlife-target-box">
        <span className="target-label">ANIMAL DETECTION</span>
        <span className="target-sub">BOUNDING BOX · MONITORED AREA</span>
      </div>

      <div className="sensor-hud-bottom">
        <span>ALERT VIEWPORT</span>
        <span>FRONTEND CONTRIBUTION</span>
      </div>
    </div>
  )
}

export function FinSentinelVisual() {
  return (
    <div className="collab-micro-vis fin-bg">
      <div className="sensor-hud-top">
        <span>
          <Cpu size={9} style={{ display: 'inline', marginRight: 4 }} />
          TRANSACTION STREAM
        </span>
        <span className="trophy-badge">3RD / HACKGRID</span>
      </div>

      <div className="fin-stream-lines">
        <div className="stream-row alert">
          <span>Incoming tx</span>
          <span>FLAGGED</span>
        </div>
        <div className="stream-row ok">
          <span>Incoming tx</span>
          <span>VERIFIED</span>
        </div>
        <div className="stream-row ok">
          <span>Incoming tx</span>
          <span>VERIFIED</span>
        </div>
      </div>

      <div className="sensor-hud-bottom">
        <span>SAMPLE STREAM</span>
        <span>BACKEND ASSISTANCE</span>
      </div>
    </div>
  )
}

export function RoadWatchVisual() {
  return (
    <div className="collab-micro-vis road-bg">
      <div className="sensor-hud-top">
        <span>
          <AlertTriangle size={9} style={{ display: 'inline', marginRight: 4 }} />
          ROAD SURFACE SCAN
        </span>
        <span>GPS SYNC</span>
      </div>

      <div className="road-radar">
        <div className="radar-sweep" />
        <div className="pothole-blip" style={{ top: '38%', left: '54%' }}>
          POTHOLE CANDIDATE
        </div>
        <div className="pothole-blip" style={{ top: '64%', left: '22%' }}>
          SURFACE ANOMALY
        </div>
      </div>

      <div className="sensor-hud-bottom">
        <span>HAZARD VIEW</span>
        <span>COLLABORATIVE PROJECT</span>
      </div>
    </div>
  )
}

export function SoftwareForensicsVisual() {
  return (
    <div className="collab-micro-vis forensics-bg">
      <div className="sensor-hud-top">
        <span>
          <FileCode2 size={9} style={{ display: 'inline', marginRight: 4 }} />
          REPOSITORY ANALYSER
        </span>
        <span>PYTHON BACKEND</span>
      </div>

      <div className="forensics-modules">
        <div className="module-chip done">
          <Layers size={9} />
          <span>ANALYZE</span>
        </div>
        <div className="module-chip done">
          <ShieldCheck size={9} />
          <span>DETECT</span>
        </div>
        <div className="module-chip active">
          <GitBranch size={9} />
          <span>REPAIR</span>
        </div>
        <div className="module-chip pending">
          <ShieldCheck size={9} />
          <span>VERIFY</span>
        </div>
      </div>

      <div className="forensics-report">PIPELINE / STATIC INSPECTION</div>

      <div className="sensor-hud-bottom">
        <span>BACKEND DEVELOPMENT</span>
        <span>REPO ANALYSIS</span>
      </div>
    </div>
  )
}
