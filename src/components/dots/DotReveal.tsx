import { useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { hasWebGL, prefersReducedMotion } from '../../lib/capabilities'
import { buildRevealGeometry, dotFragmentShader, revealVertexShader } from './dotCore'

/*
 * Dot-matrix reveal for project artwork.
 *
 * A dot field covers the artwork and dissolves diagonally as the card enters
 * the viewport. The dissolve is scrubbed by scroll progress in a ref, so the
 * canvas updates through the render loop and React is not re-rendered while
 * it plays. The canvas removes itself once the artwork is clear.
 */

type DotRevealProps = {
  color?: string
  accent?: string
}

function RevealScene({
  progress,
  color,
  accent,
  onDone,
}: {
  progress: MutableRefObject<number>
  color: string
  accent: string
  onDone: () => void
}) {
  const { gl } = useThree()
  const finished = useRef(false)

  const geometry = useMemo(() => buildRevealGeometry(), [])
  useEffect(() => () => geometry.dispose(), [geometry])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uRefDepth: { value: 7.6 },
      uPixelRatio: { value: 1 },
      uSize: { value: 2.4 },
      uColorBase: { value: new THREE.Color(color) },
      uColorAccent: { value: new THREE.Color(accent) },
    }),
    [color, accent]
  )

  useEffect(() => {
    uniforms.uPixelRatio.value = gl.getPixelRatio()
  }, [gl, uniforms])

  useFrame((state) => {
    const time = state.clock.elapsedTime
    uniforms.uTime.value = time
    uniforms.uReveal.value = progress.current

    if (progress.current >= 0.999 && !finished.current) {
      finished.current = true
      onDone()
    }
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={revealVertexShader}
        fragmentShader={dotFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest={false}
      />
    </points>
  )
}

export default function DotReveal({ color = '#f3eee5', accent = '#ff7a2f' }: DotRevealProps) {
  const [mode] = useState<'overlay' | 'off'>(() =>
    hasWebGL() && !prefersReducedMotion() ? 'overlay' : 'off'
  )
  const [done, setDone] = useState(false)
  const [inView, setInView] = useState(false)
  const [hidden, setHidden] = useState(false)
  const hostRef = useRef<HTMLDivElement>(null)
  const progress = useRef(0)

  useEffect(() => {
    if (mode !== 'overlay' || done) return
    const host = hostRef.current
    if (!host) return

    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: '60px',
    })
    observer.observe(host)
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [mode, done])

  useEffect(() => {
    if (mode !== 'overlay' || done) return
    const host = hostRef.current
    if (!host) return

    gsap.registerPlugin(ScrollTrigger)
    const context = gsap.context(() => {
      gsap.to(progress, {
        current: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: host,
          start: 'top 90%',
          end: 'top 42%',
          scrub: 0.55,
        },
      })
    }, host)

    return () => context.revert()
  }, [mode, done])

  if (mode === 'off' || done) return null

  return (
    <div className="dot-reveal" ref={hostRef} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView && !hidden ? 'always' : 'never'}
        camera={{ position: [0, 0, 7.6], fov: 45, near: 0.1, far: 30 }}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => gl.setClearAlpha(0)}
      >
        <RevealScene
          progress={progress}
          color={color}
          accent={accent}
          onDone={() => setDone(true)}
        />
      </Canvas>
    </div>
  )
}
