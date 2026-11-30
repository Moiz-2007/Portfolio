import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/* Maximum pointer influence. The original let the camera drift up to 1.2 units;
   clamping the normalised pointer keeps the composition centred on extreme
   cursor/edge positions without visibly changing the resting pose. */
const POINTER_LIMIT = 0.85

/* ── One component, one useFrame: particles + orb + sphere + camera ── */
function SceneMotion({ particleCount }: { particleCount: number }) {
  const orbRef = useRef<THREE.Mesh>(null)
  const sphereRef = useRef<THREE.Mesh>(null)
  const particlesRef = useRef<THREE.Points>(null)
  /* Own clock: a paused frameloop must not make the scene jump on resume. */
  const elapsed = useRef(0)

  const positions = useMemo(() => {
    const arr = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 24
      arr[i * 3 + 1] = (Math.random() - 0.5) * 16
      arr[i * 3 + 2] = (Math.random() - 0.5) * 14
    }
    return arr
  }, [particleCount])

  useFrame((state, delta) => {
    // Clamp delta so a long pause / tab switch cannot produce a jump.
    const dt = Math.min(delta, 0.05)
    elapsed.current += dt
    const t = elapsed.current

    const px = clamp(state.pointer.x, -POINTER_LIMIT, POINTER_LIMIT)
    const py = clamp(state.pointer.y, -POINTER_LIMIT, POINTER_LIMIT)
    // Frame-rate independent damping (equivalent to the old 0.04 lerp at 60fps).
    const ease = 1 - Math.exp(-6 * dt)

    const { camera } = state
    camera.position.x += (px * 1.2 - camera.position.x) * ease
    camera.position.y += (py * 0.7 - camera.position.y) * ease
    camera.lookAt(0, 0, 0)

    if (orbRef.current) {
      orbRef.current.rotation.x = t * 0.12 + py * 0.18
      orbRef.current.rotation.y = t * 0.18 + px * 0.22
      orbRef.current.rotation.z = t * 0.06
    }

    if (sphereRef.current) {
      sphereRef.current.rotation.y = t * 0.05
      sphereRef.current.rotation.z = t * 0.02
    }

    if (particlesRef.current) {
      // Same angular speeds as before (previous code scaled elapsed by 0.08 first).
      particlesRef.current.rotation.y = t * 0.0144
      particlesRef.current.rotation.x = Math.sin(t * 0.032) * 0.06
    }
  })

  return (
    <>
      <mesh ref={orbRef} position={[0, 0, 0]}>
        <torusKnotGeometry args={[2.4, 0.72, 200, 32, 2, 3]} />
        <meshStandardMaterial
          color="#1a1f16"
          emissive="#B8C39A"
          emissiveIntensity={0.12}
          roughness={0.35}
          metalness={0.7}
          wireframe={false}
        />
      </mesh>

      <mesh ref={sphereRef}>
        <icosahedronGeometry args={[3.8, 1]} />
        <meshBasicMaterial color="#B8C39A" wireframe opacity={0.06} transparent />
      </mesh>

      <Points ref={particlesRef} positions={positions} stride={3}>
        <PointMaterial
          transparent
          color="#B8C39A"
          size={0.045}
          sizeAttenuation
          depthWrite={false}
          opacity={0.55}
        />
      </Points>
    </>
  )
}

/* ── Main export ── */
export default function HeroScene({ onUnavailable }: { onUnavailable?: () => void }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(true)
  const [tabVisible, setTabVisible] = useState(() => !document.hidden)

  const particleCount = useMemo(() => (window.innerWidth < 768 ? 900 : 2200), [])
  /* DPR stays capped exactly as before. */
  const dpr = useMemo(() => Math.min(window.devicePixelRatio || 1, 1.8), [])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0 }
    )
    observer.observe(host)

    const handleVisibility = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  // Stop drawing entirely when scrolled past the hero or when the tab is hidden.
  const running = onScreen && tabVisible

  return (
    <div ref={hostRef} style={{ position: 'absolute', inset: 0 }}>
      <Canvas
        camera={{ position: [0, 0, 9], fov: 55 }}
        /* MSAA off: the scene is low-contrast points/wireframe on a transparent
           canvas, so at DPR 1.8 the edge difference is not perceptible while
           fill-rate cost drops measurably. */
        gl={{ antialias: false, alpha: true }}
        dpr={dpr}
        frameloop={running ? 'always' : 'never'}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            'webglcontextlost',
            (event) => {
              event.preventDefault()
              console.warn('[hero] WebGL context lost — switching to static backdrop')
              onUnavailable?.()
            },
            { once: true }
          )
        }}
      >
        <ambientLight intensity={0.3} />
        <pointLight position={[8, 8, 4]} intensity={1.4} color="#B8C39A" />
        <pointLight position={[-8, -4, -4]} intensity={0.5} color="#D7FF72" />
        <spotLight position={[0, 12, 0]} intensity={0.8} angle={0.6} penumbra={1} color="#F0EFE7" />
        <SceneMotion particleCount={particleCount} />
      </Canvas>
    </div>
  )
}
