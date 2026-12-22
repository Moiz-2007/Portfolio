import { useEffect, useMemo, useRef } from 'react'

/*
 * Contact lattice — a composed spatial object, not decoration.
 *
 * It reads as a network of nodes on three stacked planes: the same idea as a
 * system, held in depth. Geometry is deterministic, so it never re-shuffles
 * between renders. Pointer movement tilts the stack; the idle drift is CSS
 * only. The static version stands on its own when motion is reduced.
 */

type Node = { id: string; x: number; y: number; z: number; accent?: boolean }
type Edge = { id: string; from: Node; to: Node }

const SPAN = 3

function buildNet() {
  const nodes: Node[] = []
  for (let i = 0; i < SPAN; i++) {
    for (let j = 0; j < SPAN; j++) {
      for (let k = 0; k < SPAN; k++) {
        if ((i + j + k) % 5 === 2) continue
        nodes.push({
          id: `${i}${j}${k}`,
          x: (i - 1) * 58 + ((k * 7 + j * 13) % 9) - 4,
          y: (j - 1) * 40 + ((i * 11 + k * 5) % 7) - 3,
          z: (k - 1) * 58 + ((j * 3 + i * 17) % 9) - 4,
          accent: i === 2 && j === 0 && k === 1,
        })
      }
    }
  }

  const edges: Edge[] = []
  for (const a of nodes) {
    for (const b of nodes) {
      if (a.id >= b.id) continue
      const d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z)
      if (d < 78) edges.push({ id: `${a.id}-${b.id}`, from: a, to: b })
    }
  }

  /* Isometric projection: x and z give the floor, y lifts the node. */
  const project = (x: number, y: number, z: number) => ({
    sx: (x - z) * 0.72,
    sy: (x + z) * 0.4 - y,
  })

  return {
    nodes: nodes.map((node) => ({ ...node, ...project(node.x, node.y, node.z) })),
    edges: edges.map((edge) => ({
      id: edge.id,
      a: project(edge.from.x, edge.from.y, edge.from.z),
      b: project(edge.to.x, edge.to.y, edge.to.z),
      accent: edge.from.accent || edge.to.accent,
    })),
  }
}

function Layer({ depth, opacity }: { depth: number; opacity: number }) {
  const net = useMemo(buildNet, [])
  const scale = 1 + depth * 0.12
  const shift = depth * 26

  return (
    <svg
      className="contact-lattice-layer"
      viewBox="-190 -160 380 320"
      style={{ opacity, transform: `translateY(${shift}px) scale(${scale})` }}
      aria-hidden="true"
    >
      <g fill="none" strokeLinecap="round">
        {net.edges.map((edge) => (
          <line
            key={edge.id}
            x1={edge.a.sx}
            y1={edge.a.sy}
            x2={edge.b.sx}
            y2={edge.b.sy}
            stroke={edge.accent ? 'rgba(255, 122, 47, 0.55)' : 'rgba(243, 238, 229, 0.24)'}
            strokeWidth={edge.accent ? 1.1 : 0.7}
          />
        ))}
        {net.nodes.map((node) => (
          <g key={node.id}>
            <circle
              cx={node.sx}
              cy={node.sy}
              r={node.accent ? 4.4 : 2.1}
              fill={node.accent ? '#ff7a2f' : 'rgba(243, 238, 229, 0.82)'}
            />
            {node.accent && (
              <circle
                cx={node.sx}
                cy={node.sy}
                r={10}
                fill="none"
                stroke="rgba(255, 122, 47, 0.45)"
                strokeWidth="0.9"
              />
            )}
          </g>
        ))}
      </g>
    </svg>
  )
}

export default function ContactLattice() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const host = hostRef.current
    if (!host) return

    let frame = 0
    let tx = 0
    let ty = 0

    const apply = () => {
      frame = 0
      host.style.setProperty('--tilt-x', ty.toFixed(3))
      host.style.setProperty('--tilt-y', tx.toFixed(3))
    }

    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      if (rect.width === 0) return
      tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
      ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2
      if (!frame) frame = requestAnimationFrame(apply)
    }

    const reset = () => {
      tx = 0
      ty = 0
      if (!frame) frame = requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', reset)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="contact-lattice" ref={hostRef}>
      <div className="contact-lattice-stack">
        <Layer depth={-1} opacity={0.34} />
        <Layer depth={0} opacity={0.62} />
        <Layer depth={1} opacity={1} />
      </div>
    </div>
  )
}
